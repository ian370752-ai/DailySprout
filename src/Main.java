package io.github.ian370752.dailysprout;
import android.app.*;
import android.content.*;
import android.net.Uri;
import android.os.*;
import android.provider.Settings;
import android.webkit.*;
import android.widget.Toast;
import java.io.*;
import java.net.*;
import java.nio.charset.StandardCharsets;
import org.json.*;

public class Main extends Activity {
 static final String REPO="https://github.com/ian370752-ai/DailySprout";
 static final int LIMIT=16*1024*1024;
 WebView web;
 volatile String route="";
 long revision;
 void route(Intent i){
  String key=i.getStringExtra("key");
  if("sprout.today".equals(i.getAction()))route="today";
  else if("open".equals(i.getAction())&&key!=null&&key.length()<50)route=key.isEmpty()?"today":key;
 }
 protected void onNewIntent(Intent i){super.onNewIntent(i);route(i);js("window.syncDevice && syncDevice()");}
 void js(String script){runOnUiThread(()->{if(!isDestroyed())web.evaluateJavascript(script,null);});}
 void message(String s){runOnUiThread(()->Toast.makeText(this,s,Toast.LENGTH_LONG).show());}
 public void onCreate(Bundle saved){
  super.onCreate(saved);route(getIntent());
  getWindow().setStatusBarColor(0xfffff5e2);
  getWindow().setNavigationBarColor(0xfffffdf6);
  getWindow().getDecorView().setSystemUiVisibility(8208);
  Reminder.channel(this,new JSONObject());
  web=new WebView(this);
  web.getSettings().setJavaScriptEnabled(true);
  web.getSettings().setAllowFileAccess(false);
  web.getSettings().setAllowContentAccess(false);
  web.getSettings().setBlockNetworkLoads(true);
  web.setWebViewClient(new WebViewClient(){
   public boolean shouldOverrideUrlLoading(WebView w,WebResourceRequest r){return true;}
  });
  web.setWebChromeClient(new WebChromeClient());
  web.addJavascriptInterface(new Bridge(),"Android");
  setContentView(web);
  web.loadUrl("file:///android_asset/index.html");
 }
 public void onResume(){super.onResume();Reminder.schedule(this,0);js("window.refresh && refresh()");}
 public void onBackPressed(){web.evaluateJavascript("window.back && back()",v->{if(!"true".equals(v))finish();});}
 void launch(Intent i,int code){runOnUiThread(()->{try{startActivityForResult(i,code);}catch(Exception e){message("系统暂不支持此操作");}});}
 static String read(InputStream src,int limit)throws IOException{
  try(InputStream in=src;ByteArrayOutputStream b=new ByteArrayOutputStream()){
   byte[] buf=new byte[8192];int n;
   while((n=in.read(buf))!=-1){if(b.size()+n>limit)throw new IOException();b.write(buf,0,n);}
   return b.toString("UTF-8");
  }
 }
 public void onActivityResult(int code,int result,Intent data){
  super.onActivityResult(code,result,data);
  if(result!=RESULT_OK||data==null||data.getData()==null)return;
  Uri u=data.getData();
  if(!"content".equals(u.getScheme()))return;
  new Thread(()->{
   try{
    if(code==1){
     try(OutputStream o=getContentResolver().openOutputStream(u,"wt")){
      o.write(Reminder.data(this).getString("json","{\"schema\":\"DailySprout/1\",\"items\":[],\"notify\":false,\"auto\":true,\"owned\":[0,3],\"plant\":0,\"pet\":3}").getBytes(StandardCharsets.UTF_8));
     }
     message("已导出完整备份");
    }else if(code==2){
     String text=read(getContentResolver().openInputStream(u),LIMIT);
     js("restore("+JSONObject.quote(text)+")");
    }
   }catch(Exception e){message("读写失败，请检查文件或剩余空间");}
  }).start();
 }
 // OEM settings activities are optional. Leave an illustrated path on unsupported phones.
 void openReminderSettings(boolean startup){
  runOnUiThread(()->{
   if(startup){
    String[][] targets={
     {"com.oplus.safecenter","com.oplus.safecenter.permission.startup.StartupAppListActivity"},
     {"com.coloros.safecenter","com.coloros.safecenter.permission.startup.StartupAppListActivity"},
     {"com.coloros.safecenter","com.coloros.safecenter.startupapp.StartupAppListActivity"}
    };
    for(String[] target:targets){
     try{startActivity(new Intent().setClassName(target[0],target[1]));return;}
     catch(ActivityNotFoundException|SecurityException ignored){}
    }
   }else{
    try{
     startActivity(new Intent("android.settings.VIEW_ADVANCED_POWER_USAGE_DETAIL",
       Uri.parse("package:"+getPackageName())).setPackage("com.android.settings")
       .putExtra(Settings.EXTRA_APP_PACKAGE,getPackageName()));
     return;
    }catch(ActivityNotFoundException|SecurityException ignored){}
   }
   js(startup?"permissionGuide('startup',true)":"permissionGuide('battery',true)");
  });
 }
 static String validateTag(String tag){
  if(tag==null||!tag.matches("v[0-9]{1,5}([.][0-9]{1,5}){2}"))throw new IllegalArgumentException();
  return tag;
 }
 static String releaseTag(String location){
  String prefix=REPO+"/releases/tag/";
  if(location==null||!location.startsWith(prefix))throw new IllegalArgumentException();
  return validateTag(location.substring(prefix.length()));
 }
 static String checkSource(boolean api)throws Exception{
  String address=api?"https://api.github.com/repos/ian370752-ai/DailySprout/releases/latest":REPO+"/releases/latest";
  HttpURLConnection c=(HttpURLConnection)new URL(address).openConnection();
  try{
   c.setConnectTimeout(6000);c.setReadTimeout(9000);c.setUseCaches(false);
   c.setRequestProperty("User-Agent","DailySprout");
   c.setInstanceFollowRedirects(false);
   if(!api)c.setRequestMethod("HEAD");
   int status=c.getResponseCode();
   if(!api&&status>=300&&status<400)return releaseTag(c.getHeaderField("Location"));
   if(api&&status==200)return validateTag(new JSONObject(read(c.getInputStream(),524288)).getString("tag_name"));
   return status==429||status==403?"访问受限":"HTTP "+status;
  }finally{c.disconnect();}
 }
 interface Source{String get(boolean api)throws Exception;}
 static String checkVersion(String installed,Source source){
  String[] local=installed.split("[.]");
  String first="";
  for(boolean api:new boolean[]{false,true}){
   String error;
   try{
    String result=source.get(api);
    if(result.startsWith("v")){
     String[] remote=validateTag(result).substring(1).split("[.]");
     for(int i=0;i<3;i++){
      int diff=Integer.parseInt(remote[i])-Integer.parseInt(local[i]);
      if(diff!=0)return diff>0?result:"";
     }
     return "";
    }
    error=result;
   }catch(SocketTimeoutException e){error="连接超时";}
    catch(UnknownHostException e){error="域名解析失败";}
    catch(javax.net.ssl.SSLException e){error="安全连接失败";}
    catch(IOException e){error="网络连接失败";}
    catch(Exception e){error="版本信息异常";}
   if(!api)first=error;
   else return error.equals(first)?error:"发布页"+first+"，接口"+error;
  }
  return first;
 }
 static String apkUrl(String tag){
  validateTag(tag);
  return REPO+"/releases/download/"+tag+"/DailySprout-"+tag+".apk";
 }
 public class Bridge{
  @JavascriptInterface public String plantImage(String name){
   if(name==null||!name.matches("plant_[a-z]{1,24}_s[0-3][.]jpg"))return "";
   try(InputStream in=getAssets().open(name);ByteArrayOutputStream bytes=new ByteArrayOutputStream()){
    byte[] buf=new byte[8192];
    for(int n;(n=in.read(buf))!=-1;)bytes.write(buf,0,n);
    return "data:image/jpeg;base64,"+android.util.Base64.encodeToString(bytes.toByteArray(),android.util.Base64.NO_WRAP);
   }catch(IOException e){return "";}
  }
  final SharedPreferences prefs=Reminder.data(Main.this);
  @JavascriptInterface public String load(){
   synchronized(Reminder.class){
    revision=prefs.getLong("revision",0);
    return prefs.getString("json","");
   }
  }
  @JavascriptInterface public String locationKey(){String key=route;route="";return key;}
  @JavascriptInterface public String upcoming(){return prefs.getString("upcoming","");}
  @JavascriptInterface public String snapshot(String key){return key.equals("before")||key.equals("daily")?prefs.getString(key,""):"";}
  @JavascriptInterface public void feedback(boolean vibrate){
   if(vibrate)getSystemService(Vibrator.class).vibrate(VibrationEffect.createOneShot(30,80));
  }
  @JavascriptInterface public boolean changed(){return revision!=prefs.getLong("revision",0);}
  @JavascriptInterface public boolean persist(String s,boolean importing,boolean broken){
   synchronized(Reminder.class){
    if(changed()||s.getBytes(StandardCharsets.UTF_8).length>LIMIT)return false;
    SharedPreferences.Editor e=prefs.edit();
    if(broken)e.putString("damaged",prefs.getString("json",""));else Reminder.backup(prefs,e,importing);
    if(importing)e.remove("later").remove("next");
    if(!e.putString("json",s).putLong("revision",revision+1).commit())return false;
    revision++;
    if(importing)getSystemService(NotificationManager.class).cancelAll();
    Reminder.schedule(Main.this,0);
    return true;
   }
  }
  @JavascriptInterface public void dismiss(int id){
   NotificationManager nm=getSystemService(NotificationManager.class);
   for(android.service.notification.StatusBarNotification note:nm.getActiveNotifications())
    if(note.getId()==id)nm.cancel(note.getTag(),id);
  }
  @JavascriptInterface public boolean enabled(){
   NotificationManager nm=getSystemService(NotificationManager.class);
   try{return nm.areNotificationsEnabled()&&nm.getNotificationChannel(Reminder.channel(Main.this,new JSONObject(prefs.getString("json","{}")))).getImportance()!=0;}
   catch(Exception e){return false;}
  }
  @JavascriptInterface public void request(){
   if(Build.VERSION.SDK_INT>=33&&!enabled())runOnUiThread(()->requestPermissions(new String[]{"android.permission.POST_NOTIFICATIONS"},3));
   else if(!enabled())action("permission");
  }
  @JavascriptInterface public void action(String cmd){
   switch(cmd){
    case "test":case "laterTest":
     if(!enabled()){message("请先允许系统通知");request();break;}
     try{Reminder.test(Main.this,cmd.equals("laterTest"));if(cmd.equals("laterTest"))message("已安排一分钟后的测试，请锁屏等待");}
     catch(Exception e){message("测试失败，请检查系统权限");}break;
    case "battery":case "startup":openReminderSettings(cmd.equals("startup"));break;
    case "systemSettings":launch(new Intent(Settings.ACTION_SETTINGS),-1);break;
    case "appDetails":launch(new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS,Uri.parse("package:"+getPackageName())),-1);break;
    case "export":launch(new Intent(Intent.ACTION_CREATE_DOCUMENT).setType("application/json").addCategory(Intent.CATEGORY_OPENABLE).putExtra(Intent.EXTRA_TITLE,"DailySprout-"+java.time.LocalDate.now()+".json"),1);break;
    case "import":launch(new Intent(Intent.ACTION_OPEN_DOCUMENT).setType("*/*").addCategory(Intent.CATEGORY_OPENABLE),2);break;
    case "permission":launch(new Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS).putExtra(Settings.EXTRA_APP_PACKAGE,getPackageName()),-1);break;
    case "site":launch(new Intent(Intent.ACTION_VIEW,Uri.parse(REPO)),-1);break;
   }
  }
  @JavascriptInterface public void check(boolean manual){
   new Thread(()->{
    String result;
    try{
     String installed=getPackageManager().getPackageInfo(getPackageName(),0).versionName;
     result=checkVersion(installed,Main::checkSource);
    }catch(Exception e){result="无法读取本机版本";}
    js("updateResult("+JSONObject.quote(result)+","+manual+")");
   }).start();
  }
  @JavascriptInterface public void download(String tag){
   try{
    String url=apkUrl(tag),title="今天也浇水了 "+tag;
    DownloadManager dm=getSystemService(DownloadManager.class);
    int active=DownloadManager.STATUS_PENDING|DownloadManager.STATUS_RUNNING|DownloadManager.STATUS_PAUSED;
    try(android.database.Cursor jobs=dm.query(new DownloadManager.Query().setFilterByStatus(active))){
     while(jobs!=null&&jobs.moveToNext()){
      if(title.equals(jobs.getString(jobs.getColumnIndexOrThrow(DownloadManager.COLUMN_TITLE)))){
       message("已在下载队列中，请查看系统通知");return;
      }
     }
    }
    DownloadManager.Request request=new DownloadManager.Request(Uri.parse(url))
     .setTitle(title).setMimeType("application/vnd.android.package-archive")
     .setNotificationVisibility(DownloadManager.Request.VISIBILITY_VISIBLE_NOTIFY_COMPLETED);
    // Older devices use the system download cache without requesting storage access.
    if(Build.VERSION.SDK_INT>=29)request.setDestinationInExternalPublicDir(Environment.DIRECTORY_DOWNLOADS,
     "DailySprout-"+tag+"-"+System.currentTimeMillis()+".apk");
    if(dm.enqueue(request)<0)throw new IllegalStateException();
    message("已开始下载，完成后点系统通知安装");
   }catch(RuntimeException e){message("无法开始下载，请检查系统下载管理器是否已启用");}
  }
 }
}
