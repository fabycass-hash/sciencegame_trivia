package cl.sabe.trivia;
import android.app.Activity;
import android.os.Bundle;
import android.webkit.*;
public class Main extends Activity {
 private ValueCallback<android.net.Uri[]> callback;
 protected void onActivityResult(int request,int result,android.content.Intent data){
  super.onActivityResult(request,result,data);
  if(request==7 && callback!=null){
   callback.onReceiveValue(result==RESULT_OK && data!=null && data.getData()!=null && "content".equals(data.getData().getScheme())?new android.net.Uri[]{data.getData()}:null);
   callback=null;
  }
 }
 public void onCreate(Bundle state) {
  super.onCreate(state);
  WebView w=new WebView(this);
  w.getSettings().setJavaScriptEnabled(true);
  w.getSettings().setDomStorageEnabled(true);
  w.getSettings().setAllowFileAccess(false);
  w.setWebViewClient(new WebViewClient(){
   public boolean shouldOverrideUrlLoading(WebView view,String url){return true;}
  });
  w.setWebChromeClient(new WebChromeClient(){
   public boolean onShowFileChooser(WebView view, ValueCallback<android.net.Uri[]> cb, FileChooserParams params){
    if(callback!=null)callback.onReceiveValue(null);
    callback=cb;
    android.content.Intent intent=new android.content.Intent(android.content.Intent.ACTION_OPEN_DOCUMENT);
    intent.addCategory(android.content.Intent.CATEGORY_OPENABLE);
    intent.setType(params.getAcceptTypes().length>0 && params.getAcceptTypes()[0].startsWith("image/")?"image/*":"application/pdf");
    try{startActivityForResult(intent,7);}catch(Exception e){callback.onReceiveValue(null);callback=null;}
    return true;
   }
  });
  setContentView(w);
  w.loadUrl("file:///android_asset/index.html");
 }
}
