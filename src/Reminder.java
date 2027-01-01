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
 static boolean due(JSONObject h,LocalDate d)throws JSONException{
  LocalDate start=LocalDate.parse(h.getString("start"));
  JSONArray log=h.getJSONArray("log");
  if(d.isBefore(start)||!h.isNull("stop")||has(log,d.toString()))return false;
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
 static synchronized void schedule(Context c,long fired){
  AlarmManager am=c.getSystemService(AlarmManager.class);
  PendingIntent pi=PendingIntent.getBroadcast(c,0,new Intent(c,Reminder.class).setAction("sprout"),PendingIntent.FLAG_IMMUTABLE);
  am.cancel(pi);
  try{
   JSONObject db=new JSONObject(data(c).getString("json","{}"));
   if(!db.optBoolean("notify"))return;
   JSONArray items=db.getJSONArray("items");
   ZoneId zone=ZoneId.systemDefault();
   long now=System.currentTimeMillis(),next=Long.MAX_VALUE;
   LocalDate today=LocalDate.now(zone);
   for(int i=0;i<items.length();i++){
    JSONObject h=items.getJSONObject(i);
    if(!h.isNull("stop"))continue;
    LocalDate d=LocalDate.parse(h.getString("start"));
    if(d.isBefore(today))d=today;
    JSONArray plans=h.optJSONArray("plans");
    for(int j=0;j<370;j++,d=d.plusDays(1)){
     if(d.atStartOfDay(zone).toInstant().toEpochMilli()>next)break;
     if(!due(h,d))continue;
     JSONArray times=new JSONArray().put(h.getString("time"));
     for(int k=plans==null?-1:plans.length()-1;k>=0;k--){
      JSONObject plan=plans.getJSONObject(k);
      if(plan.getString("from").compareTo(d.toString())<=0){times=plan.getJSONArray("times");break;}
     }
     JSONArray marks=h.getJSONObject("water").optJSONArray(d.toString());
     boolean found=false;
     for(int k=0;k<times.length();k++){
      if(marks!=null&&!marks.isNull(k))continue;
      String time=times.getString(k);
      long at=d.atTime(LocalTime.parse(time)).atZone(zone).toInstant().toEpochMilli();
      if(at>now){next=Math.min(next,at);found=true;continue;}
      if(fired>0&&at>=fired)show(c,h,time);
     }
     if(found)break;
    }
   }
   if(next!=Long.MAX_VALUE){
    data(c).edit().putLong("next",next).apply();
    try{if(exact(c)){am.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP,next,pi);return;}}catch(SecurityException ignored){}
    am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP,next,pi);
   }
  }catch(Exception e){android.util.Log.e("DailySprout","Reminder failed",e);}
 }
 static void show(Context c,JSONObject h,String time)throws JSONException{
  NotificationManager nm=c.getSystemService(NotificationManager.class);
  if(!nm.areNotificationsEnabled())return;
  PendingIntent open=PendingIntent.getActivity(c,0,new Intent(c,Main.class).addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP),PendingIntent.FLAG_IMMUTABLE);
  nm.notify(time,h.getInt("id"),new Notification.Builder(c,CHANNEL).setSmallIcon(R.drawable.leaf)
    .setContentTitle(time+" · "+h.getString("name")).setContentText("该给小芽浇水啦，点这里去打卡").setContentIntent(open).setAutoCancel(true).build());
 }
 public void onReceive(Context c,Intent intent){schedule(c,"sprout".equals(intent.getAction())?data(c).getLong("next",0):0);}
}
