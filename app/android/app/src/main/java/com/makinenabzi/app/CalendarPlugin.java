package com.makinenabzi.app;

import android.content.Intent;
import android.provider.CalendarContract;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/** Fuar takvimi: etkinliği sistem takvimine ekleme ekranında açar. */
@CapacitorPlugin(name = "Calendar")
public class CalendarPlugin extends Plugin {

    @PluginMethod
    public void addEvent(PluginCall call) {
        try {
            Intent intent = new Intent(Intent.ACTION_INSERT);
            intent.setData(CalendarContract.Events.CONTENT_URI);
            intent.putExtra(CalendarContract.Events.TITLE, call.getString("title", ""));
            intent.putExtra(CalendarContract.Events.EVENT_LOCATION, call.getString("location", ""));
            intent.putExtra(CalendarContract.Events.DESCRIPTION, call.getString("description", ""));

            Long start = call.getLong("start");
            Long end = call.getLong("end");
            if (start != null) {
                intent.putExtra(CalendarContract.EXTRA_EVENT_BEGIN_TIME, start);
            }
            if (end != null) {
                intent.putExtra(CalendarContract.EXTRA_EVENT_END_TIME, end);
            }
            intent.putExtra(CalendarContract.EXTRA_EVENT_ALL_DAY, true);

            getActivity().startActivity(intent);
            call.resolve();
        } catch (Exception error) {
            call.reject("Takvim uygulaması açılamadı", error);
        }
    }
}
