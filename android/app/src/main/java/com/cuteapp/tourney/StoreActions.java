package com.cuteapp.tourney;

import android.app.Activity;
import android.content.Intent;
import android.content.ActivityNotFoundException;
import android.net.Uri;
import com.google.android.play.core.appupdate.AppUpdateManager;
import com.google.android.play.core.appupdate.AppUpdateManagerFactory;
import com.google.android.play.core.appupdate.AppUpdateInfo;
import com.google.android.play.core.install.InstallStateUpdatedListener;
import com.google.android.play.core.install.model.AppUpdateType;
import com.google.android.play.core.install.model.InstallStatus;
import org.json.JSONObject;

final class StoreActions {
    interface Reply { void send(String id, JSONObject value, String error); }
    interface Events { void send(int status); }
    static final int UPDATE_REQUEST = 12;
    private final MainActivity activity;
    private final AppUpdateManager updates;
    private final Reply reply;
    private final InstallStateUpdatedListener listener;
    private String pendingFlow;
    StoreActions(MainActivity activity, Reply reply, Events events) {
        this.activity=activity; this.reply=reply;
        updates=AppUpdateManagerFactory.create(activity);
        listener=state->events.send(state.installStatus()); updates.registerListener(listener);
    }
    void request(String id,String action) {
        switch(action) {
            case "info":
                try { JSONObject value=new JSONObject();value.put("version",BuildConfig.VERSION_NAME);value.put("build",BuildConfig.VERSION_CODE);reply.send(id,value,null); }catch(Exception e){reply.send(id,null,"Unavailable");}return;
            case "rate": case "store": case "feedback":
                try {
                    if(action.equals("feedback"))activity.startActivity(new Intent(Intent.ACTION_SENDTO,Uri.parse("mailto:hanguyen7286@gmail.com?subject=Tourney")));
                    else {
                        try{activity.startActivity(new Intent(Intent.ACTION_VIEW,Uri.parse("market://details?id="+activity.getPackageName())));}
                        catch(ActivityNotFoundException e){activity.startActivity(new Intent(Intent.ACTION_VIEW,Uri.parse("https://play.google.com/store/apps/details?id="+activity.getPackageName())));}
                    }
                    reply.send(id,new JSONObject(),null);
                }catch(ActivityNotFoundException e){reply.send(id,null,"Store or email unavailable");}return;
            case "check":
                updates.getAppUpdateInfo().addOnSuccessListener(info->{
                    try {JSONObject value=new JSONObject();value.put("updateAvailability",info.updateAvailability());value.put("installStatus",info.installStatus());value.put("availableVersionCode",info.availableVersionCode());value.put("flexibleUpdateAllowed",info.isUpdateTypeAllowed(AppUpdateType.FLEXIBLE));value.put("immediateUpdateAllowed",info.isUpdateTypeAllowed(AppUpdateType.IMMEDIATE));reply.send(id,value,null);}
                    catch(Exception e){reply.send(id,null,"Update unavailable");}
                }).addOnFailureListener(e->reply.send(id,null,"Update check failed"));return;
            case "flexible": case "immediate":
                if(pendingFlow!=null){reply.send(id,null,"Update already in progress");return;}
                pendingFlow=id;
                updates.getAppUpdateInfo().addOnSuccessListener(info->start(info,id,action.equals("flexible")?AppUpdateType.FLEXIBLE:AppUpdateType.IMMEDIATE)).addOnFailureListener(e->{pendingFlow=null;reply.send(id,null,"Update check failed");});return;
            case "complete":
                updates.getAppUpdateInfo().addOnSuccessListener(info->{
                    if(info.installStatus()!=InstallStatus.DOWNLOADED){reply.send(id,null,"Update is not downloaded");return;}
                    updates.completeUpdate().addOnSuccessListener(n->reply.send(id,new JSONObject(),null)).addOnFailureListener(e->reply.send(id,null,"Install failed"));
                }).addOnFailureListener(e->reply.send(id,null,"Update check failed"));return;
            default:reply.send(id,null,"Unsupported action");
        }
    }
    @SuppressWarnings("deprecation")
    private void start(AppUpdateInfo info,String id,int type){
        try{if(!info.isUpdateTypeAllowed(type)||!updates.startUpdateFlowForResult(info,type,activity,UPDATE_REQUEST)){pendingFlow=null;reply.send(id,null,"Update flow unavailable");}}
        catch(Exception e){pendingFlow=null;reply.send(id,null,"Update flow failed");}
    }
    void result(int code){String id=pendingFlow;pendingFlow=null;if(id==null)return;try{JSONObject value=new JSONObject();value.put("code",code==Activity.RESULT_OK?0:code==Activity.RESULT_CANCELED?1:2);reply.send(id,value,null);}catch(Exception e){reply.send(id,null,"Update failed");}}
    void destroy(){updates.unregisterListener(listener);}
}
