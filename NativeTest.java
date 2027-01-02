package io.github.ian370752.dailysprout;
import java.time.LocalDate;
import org.json.*;
public class NativeTest {
 public static void main(String[] args)throws Exception{
  JSONObject h=new JSONObject("{start:'2024-01-01',kind:2,dates:[31],mode:'abs',time:'08:00',water:{},log:[]}");
  assert Reminder.due(h,LocalDate.parse("2024-02-29"));
  assert !Reminder.due(h,LocalDate.parse("2024-02-28"));
  h.put("plans",new JSONArray("[{from:'2024-03-01',times:['07:30','22:00'],anchor:'2024-03-01',rule:{kind:3,gap:1}}]"));
  assert Reminder.due(h,LocalDate.parse("2024-02-29"));
  assert !Reminder.due(h,LocalDate.parse("2024-03-02"));
  assert Reminder.due(h,LocalDate.parse("2024-03-03"));
  String d="2024-03-03";
  h.getJSONObject("water").put(d,new JSONArray("[0,null]"));
  assert Reminder.times(h,d).length()==2&&Reminder.hit(h,d,0)&&!Reminder.hit(h,d,1);
  assert Reminder.key(h.put("id",2),LocalDate.parse(d),"22:00").equals("2|2024-03-03|22:00");
  h.put("breaks",new JSONArray("[['2024-03-03','2024-03-04']]"));
  assert !Reminder.due(h,LocalDate.parse(d));
  assert Reminder.due(h,LocalDate.parse("2024-03-05"));
  h.remove("plans");h.put("kind",4).put("unit","week").put("goal",1).getJSONArray("log").put("2024-03-06");
  assert !Reminder.due(h,LocalDate.parse("2024-03-10"));
  assert Reminder.due(h,LocalDate.parse("2024-03-11"));
  h.put("kind",0).put("plans",new JSONArray("[{from:'2027-01-03',skipFrom:'2027-01-02',times:['08:00'],anchor:'2027-01-03',rule:{kind:0}}]"));
  assert Reminder.due(h,LocalDate.parse("2027-01-01"));
  assert !Reminder.due(h,LocalDate.parse("2027-01-02"));
  assert Reminder.due(h,LocalDate.parse("2027-01-03"));
  assert Main.apkUrl("v1.6.7").equals("https://github.com/ian370752-ai/DailySprout/releases/download/v1.6.7/DailySprout-v1.6.7.apk");
  for(String invalid:new String[]{null,"","1.6.7","v1.6.7/other","v1.6.7?url=foo"}){
   try{Main.apkUrl(invalid);throw new AssertionError(invalid);}catch(IllegalArgumentException expected){}
  }
  String local="1.6.7";
  assert Main.checkVersion(local,api->{assert !api;return Main.releaseTag(Main.REPO+"/releases/tag/v1.6.8");}).equals("v1.6.8");
  assert Main.checkVersion(local,api->{if(!api)throw new java.net.SocketTimeoutException();return "v1.10.0";}).equals("v1.10.0");
  assert Main.checkVersion(local,api->api?"v1.6.7":"HTTP 502").isEmpty();
  assert Main.checkVersion(local,api->"v1.5.99").isEmpty();
  assert Main.checkVersion(local,api->{throw new java.net.UnknownHostException();}).equals("域名解析失败");
  assert Main.checkVersion(local,api->api?"访问受限":"HTTP 503").contains("访问受限");
  assert Main.checkVersion(local,api->api?"v1.6.9":Main.releaseTag("https://example.org/releases/tag/v9.9.9")).equals("v1.6.9");
  assert Main.checkVersion(local,api->"v1.6.8-beta").equals("版本信息异常");
  System.out.println("Native schedule, release fallback and APK URL OK");
 }
}
