package io.github.ian370752.dailysprout;
import android.appwidget.*;
import android.content.*;
import android.widget.RemoteViews;
import java.time.LocalDate;
import org.json.*;

public class SproutWidget extends AppWidgetProvider {
 public void onUpdate(Context c,AppWidgetManager manager,int[] ids){update(c);}
 static void update(Context c){
  AppWidgetManager wm=AppWidgetManager.getInstance(c);
  ComponentName component=new ComponentName(c,SproutWidget.class);
  if(wm.getAppWidgetIds(component).length==0)return;
  try{
   JSONObject db=new JSONObject(Reminder.data(c).getString("json","{\"items\":[]}"));
   JSONArray items=db.getJSONArray("items");
   LocalDate d=LocalDate.now();String first="99:99",key="",label="今日没有待办";
   int done=0,total=0;
   for(int j=0;j<items.length();j++){
    JSONObject h=items.getJSONObject(j);
    if(h.optBoolean("removed"))continue;
    if(Reminder.has(h.getJSONArray("log"),d.toString())){done++;total++;continue;}
    if(!Reminder.due(h,d))continue;
    total++;
    JSONArray a=Reminder.times(h,d.toString());
    for(int i=0;i<a.length();i++){
     String t=a.getString(i);
     if(t.compareTo(first)<0&&!Reminder.hit(h,d.toString(),i)){
      first=t;key=Reminder.key(h,d,t);label=t+" "+h.getString("name");
     }
    }
   }
   RemoteViews v=new RemoteViews(c.getPackageName(),R.layout.widget);
   v.setTextViewText(R.id.upcoming,done+"/"+total+" 项 · "+label);
   v.setOnClickPendingIntent(R.id.card,Reminder.intent(c,key,"open"));
   wm.updateAppWidget(component,v);
  }catch(Exception e){android.util.Log.w("DailySprout","Widget unavailable");}
 }
}
