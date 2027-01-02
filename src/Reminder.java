package io.github.ian370752.dailysprout;
import android.app.*;
import android.content.*;
import android.os.Build;
import java.time.*;
import java.time.temporal.*;
import org.json.*;

public class Reminder extends BroadcastReceiver {
 static final String CHANNEL="habits";
 static SharedPreferences data(Context c){return c.getSharedPreferences("garden",0);}
 static boolean exact(Context c){return Build.VERSION.SDK_INT<31||c.getSystemService(AlarmManager.class).canScheduleExactAlarms();}
 static boolean has(JSONArray a,Object x)throws JSONException{
  for(int i=0;i<a.length();i++)if(a.get(i).equals(x))return true;
  return false;
 }
 static boolean expired(JSONObject h,LocalDate d){
  return !h.isNull("until")&&d.toString().compareTo(h.optString("until"))>0;
 }
 static boolean due(JSONObject h,LocalDate d)throws JSONException{
  LocalDate start=LocalDate.parse(h.getString("start"));
  JSONArray log=h.getJSONArray("log");
  if(expired(h,d)||d.isBefore(start)||!h.isNull("stop")||has(log,d.toString()))return false;
  if(resumeDate(h,d)!=null)return false;
  JSONObject p=plan(h,d.toString());
  if(p!=null&&p.has("rule")){
   start=LocalDate.parse(p.getString("anchor"));
   h=p.getJSONObject("rule");
  }
  int n=d.getDayOfMonth(),end=d.lengthOfMonth(),dow=d.getDayOfWeek().getValue();
  switch(h.getInt("kind")){
   case 0:return true;
   case 1:return has(h.getJSONArray("days"),dow);
   case 2:
    String mode=h.getString("mode");
    if(mode.equals("rel")){
     int nth=h.getInt("nth");
     return dow==h.getInt("dow")&&(nth==6?n+7>end:(n-1)/7+1==nth);
    }
    JSONArray dates=h.getJSONArray("dates");
    for(int j=0;j<dates.length();j++){
     int v=dates.getInt(j);
     if(n==(mode.equals("back")?end-v+1:Math.min(end,v)))return true;
    }
    return false;
   case 3:return ChronoUnit.DAYS.between(start,d)%(h.getInt("gap")+1)==0;
   default:
    String first=(h.getString("unit").equals("week")?d.minusDays(dow-1):d.withDayOfMonth(1)).toString();
    int count=0;
    for(int i=0;i<log.length();i++){
     String s=log.getString(i);
     if(s.compareTo(first)>=0&&s.compareTo(d.toString())<=0)count++;
    }
    return count<h.getInt("goal");
  }
 }
 static LocalDate resumeDate(JSONObject h,LocalDate day)throws JSONException{
  String d=day.toString();
  JSONArray plans=h.optJSONArray("plans");
  for(int i=0;plans!=null&&i<plans.length();i++){
   JSONObject p=plans.getJSONObject(i);
   if(p.has("skipFrom")&&p.getString("skipFrom").compareTo(d)<=0&&p.getString("from").compareTo(d)>0)
    return LocalDate.parse(p.getString("from"));
  }
  JSONArray a=h.optJSONArray("breaks");
  for(int i=0;a!=null&&i<a.length();i++){
   JSONArray b=a.getJSONArray(i);
   if(b.getString(0).compareTo(d)<=0&&b.getString(1).compareTo(d)>=0)
    return LocalDate.parse(b.getString(1)).plusDays(1);
  }
  return null;
 }
 static JSONObject plan(JSONObject h,String d)throws JSONException{
  JSONArray a=h.optJSONArray("plans");
  for(int i=a==null?-1:a.length()-1;i>=0;i--){
   JSONObject p=a.getJSONObject(i);
   if(p.getString("from").compareTo(d)<=0)return p;
  }
  return null;
 }
 static JSONArray times(JSONObject h,String d)throws JSONException{
  JSONObject p=plan(h,d);
  return p==null?new JSONArray().put(h.getString("time")):p.getJSONArray("times");
 }
 static boolean hit(JSONObject h,String d,int i)throws JSONException{
  Object v=h.getJSONObject("water").opt(d);
  return v instanceof JSONArray?!((JSONArray)v).isNull(i):v!=null&&v!=JSONObject.NULL;
 }
 static String key(JSONObject h,LocalDate d,String time)throws JSONException{return h.getInt("id")+"|"+d+"|"+time;}
 static PendingIntent intent(Context c,String key,String action){
  boolean open=action.equals("open");
  Intent i=new Intent(c,open?Main.class:Reminder.class).setAction(action)
    .setData(android.net.Uri.fromParts("sprout",key.isEmpty()?"today":key,null)).putExtra("key",key);
  int flags=PendingIntent.FLAG_UPDATE_CURRENT|PendingIntent.FLAG_IMMUTABLE;
  if(open)return PendingIntent.getActivity(c,0,i.addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP),flags);
  return PendingIntent.getBroadcast(c,0,i,flags);
 }
 static String channel(Context c,JSONObject db){
  boolean sound=db.optBoolean("sound",true),buzz=db.optBoolean("buzz",true);
  String id=sound&&buzz?CHANNEL:CHANNEL+(sound?"tone":buzz?"vibrate":"quiet");
  NotificationManager nm=c.getSystemService(NotificationManager.class);
  if(nm.getNotificationChannel(id)==null){
   NotificationChannel ch=new NotificationChannel(id,"习惯提醒"+(sound?" · 声音":"")+(buzz?" · 振动":""),NotificationManager.IMPORTANCE_HIGH);
   ch.enableVibration(buzz);if(!sound)ch.setSound(null,null);nm.createNotificationChannel(ch);
  }
  return id;
 }
 static void post(Context c,JSONObject db,String k,String title,String body){
  NotificationManager nm=c.getSystemService(NotificationManager.class);
  if(!nm.areNotificationsEnabled())return;
  Notification.Builder b=new Notification.Builder(c,channel(c,db)).setSmallIcon(R.drawable.leaf)
    .setContentTitle(title).setContentText(body).setContentIntent(intent(c,k,"open")).setAutoCancel(true);
  if(!k.isEmpty())b.addAction(android.R.drawable.checkbox_on_background,"已完成",intent(c,k,"done"))
    .addAction(android.R.drawable.ic_menu_recent_history,"稍后提醒 · "+db.optInt("delay",10)+" 分钟",intent(c,k,"later"));
  nm.notify(k,1,b.build());
 }
 static void alarm(Context c,long at,String action){
  AlarmManager am=c.getSystemService(AlarmManager.class);
  PendingIntent pi=intent(c,"",action);
  if(at==Long.MAX_VALUE){am.cancel(pi);return;}
  try{if(exact(c)){am.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP,at,pi);return;}}catch(SecurityException ignored){}
  am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP,at,pi);
 }
 static void test(Context c,boolean later)throws JSONException{
  if(later)alarm(c,System.currentTimeMillis()+60000,"test");
  else post(c,new JSONObject(data(c).getString("json","{}")),"","🌱 测试提醒","通知已送达，记得给小芽浇水哦");
 }
 static synchronized void schedule(Context c,long unused){
  try{
   SharedPreferences prefs=data(c);
   JSONObject db=new JSONObject(prefs.getString("json","{}"));
   // Cancel the pre-1.6 single alarm on upgrade.
   PendingIntent old=PendingIntent.getBroadcast(c,0,new Intent(c,Reminder.class).setAction("sprout"),PendingIntent.FLAG_NO_CREATE|PendingIntent.FLAG_IMMUTABLE);
   if(old!=null){c.getSystemService(AlarmManager.class).cancel(old);old.cancel();}
   boolean enabled=db.optBoolean("notify");
   JSONArray items=enabled?db.getJSONArray("items"):new JSONArray();
   long now=System.currentTimeMillis(),next=Long.MAX_VALUE,previous=prefs.getLong("next",0);
   long floor=previous>0?Math.max(previous,now-6*3600000):now+1;
   JSONObject snooze=new JSONObject(prefs.getString("later","{}")),keep=new JSONObject();
   String label="";
   LocalDate today=LocalDate.now();ZoneId zone=ZoneId.systemDefault();
   java.util.Set<String> valid=new java.util.HashSet<>();
   for(int j=0;j<items.length();j++){
    JSONObject h=items.getJSONObject(j);
    if(!h.isNull("stop"))continue;
    LocalDate start=LocalDate.parse(h.getString("start"));
    LocalDate d=start.isAfter(today)?start:today.minusDays(1);
    for(int n=0;n<740;n++,d=d.plusDays(1)){
     LocalDate resume;
     while((resume=resumeDate(h,d))!=null)d=resume;
     if(d.getYear()>2099||expired(h,d))break;
     if(d.isAfter(today)&&d.atStartOfDay(zone).toInstant().toEpochMilli()>next)break;
     if(!due(h,d))continue;
     JSONArray a=times(h,d.toString());
     for(int i=0;i<a.length();i++){
      if(hit(h,d.toString(),i))continue;
      String t=a.getString(i),k=key(h,d,t);
      long at=d.atTime(LocalTime.parse(t)).atZone(zone).toInstant().toEpochMilli();
      if(d.isBefore(today)&&!snooze.has(k)&&at<floor)continue;
      valid.add(k);
      if(snooze.has(k))at=snooze.getLong(k);
      if(at>now){
       if(snooze.has(k))keep.put(k,at);
       if(at<next){next=at;label=Instant.ofEpochMilli(at).atZone(zone).format(java.time.format.DateTimeFormatter.ofPattern("MM-dd HH:mm"))+" "+h.getString("name");}
      }else if(at>=floor||snooze.has(k)){
       post(c,db,k,t+" · "+h.getString("name"),"第 "+(i+1)+" 次，共 "+a.length()+" 次 · 给小芽浇水啦");
      }
     }
    }
   }
   NotificationManager nm=c.getSystemService(NotificationManager.class);
   for(android.service.notification.StatusBarNotification note:nm.getActiveNotifications()){
    String k=note.getTag();
    if(k!=null&&!k.isEmpty()&&!valid.contains(k))nm.cancel(k,note.getId());
   }
   alarm(c,next,"wake");
   prefs.edit().putLong("next",next==Long.MAX_VALUE?0:next).putString("upcoming",label).putString("later",keep.toString()).apply();
   SproutWidget.update(c);
  }catch(Exception e){android.util.Log.e("DailySprout","Reminder failed",e);}
 }
 static synchronized void respond(Context c,String k,boolean done)throws JSONException{
  SharedPreferences prefs=data(c);
  JSONObject db=new JSONObject(prefs.getString("json","{}"));
  if(!db.optBoolean("notify"))return;
  JSONArray items=db.getJSONArray("items");
  String[] parts=k.split("[|]");
  LocalDate date=LocalDate.parse(parts[1]);
  if(date.isAfter(LocalDate.now()))return;
  for(int j=0;j<items.length();j++){
   JSONObject h=items.getJSONObject(j);
   if(h.getInt("id")!=Integer.parseInt(parts[0])||!due(h,date))continue;
   String d=parts[1];
   JSONArray slots=times(h,d);
   for(int i=0;i<slots.length();i++){
    if(!slots.getString(i).equals(parts[2])||hit(h,d,i))continue;
    SharedPreferences.Editor editor=prefs.edit();
    if(!done){
     JSONObject delays=new JSONObject(prefs.getString("later","{}"));
     delays.put(k,System.currentTimeMillis()+60000L*db.optInt("delay",10));
     editor.putString("later",delays.toString());
    }else{
     JSONObject water=h.getJSONObject("water"),p=plan(h,d),r=p!=null&&p.has("rule")?p.getJSONObject("rule"):h;
     if(r.getInt("kind")==4){
      int count=0;JSONArray log=h.getJSONArray("log");
      boolean weekly=r.getString("unit").equals("week");
      LocalDate first=weekly?date.minusDays(date.getDayOfWeek().getValue()-1):date.withDayOfMonth(1);
      LocalDate end=weekly?first.plusWeeks(1):first.plusMonths(1);
      for(int l=0;l<log.length();l++){
       LocalDate day=LocalDate.parse(log.getString(l));
       if(!day.isBefore(first)&&day.isBefore(end))count++;
      }
      if(count>=r.getInt("goal"))return;
     }
     int plant=h.isNull("bind")?db.getInt("plant"):h.getInt("bind");
     if(!r.optString("measure","").isEmpty()){
      if(!h.has("amounts"))h.put("amounts",new JSONObject());
      h.getJSONObject("amounts").put(d+"/"+parts[2],r.getInt("target"));
     }
     int reward=h.optInt("reward",5);
     if(reward!=5){
      if(!h.has("rewards"))h.put("rewards",new JSONObject());
      h.getJSONObject("rewards").put(d+"/"+parts[2],reward);
     }
     boolean full=true;
     if(slots.length()==1)water.put(d,plant);
     else{
      JSONArray marks=water.optJSONArray(d);
      if(marks==null){marks=new JSONArray();while(marks.length()<slots.length())marks.put(JSONObject.NULL);}
      marks.put(i,plant);water.put(d,marks);
      for(int m=0;m<slots.length();m++)if(marks.isNull(m))full=false;
     }
     if(full)h.getJSONArray("log").put(d);
     String json=db.toString();
     if(json.getBytes(java.nio.charset.StandardCharsets.UTF_8).length>Main.LIMIT)return;
     backup(prefs,editor,false);
     editor.putString("json",json).putLong("revision",prefs.getLong("revision",0)+1);
    }
    if(editor.commit())c.getSystemService(NotificationManager.class).cancel(k,1);
    return;
   }
  }
 }
 static void backup(SharedPreferences prefs,SharedPreferences.Editor editor,boolean importing){
  String old=prefs.getString("json",null),day=LocalDate.now().toString();
  if(old==null)return;
  if(importing)editor.putString("before",old);
  if(!day.equals(prefs.getString("day","")))editor.putString("daily",old).putString("day",day);
 }
 public void onReceive(Context c,Intent i){
  String a=i.getAction();
  try{
   if("test".equals(a)){test(c,false);return;}
   if("done".equals(a)||"later".equals(a))respond(c,i.getStringExtra("key"),"done".equals(a));
   schedule(c,0);
  }catch(Exception e){android.util.Log.e("DailySprout","Notification action failed",e);}
 }
}
