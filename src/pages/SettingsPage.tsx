import { AppLayout } from "@/components/AppLayout";
import { useState, useEffect } from "react";
import { api } from "@/lib/api";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";

const SettingsPage = () => {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  
  const [farmName, setFarmName] = useState("");
  const [location, setLocation] = useState("");
  const [phone, setPhone] = useState("");
  const [waterQualityAlerts, setWaterQualityAlerts] = useState(true);
  const [fishBehaviorAlerts, setFishBehaviorAlerts] = useState(true);
  const [emailNotifications, setEmailNotifications] = useState(false);
  const [smsNotifications, setSmsNotifications] = useState(false);
  const [maxTemperature, setMaxTemperature] = useState("32");
  const [minPh, setMinPh] = useState("6.0");
  const [maxPh, setMaxPh] = useState("8.0");
  const [minDo, setMinDo] = useState("5.0");

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const data = await api.getSettings();
        setFarmName(data.farmName || "");
        setLocation(data.location || "");
        setPhone(data.phone || "");
        setWaterQualityAlerts(data.waterQualityAlerts === 1);
        setFishBehaviorAlerts(data.fishBehaviorAlerts === 1);
        setEmailNotifications(data.emailNotifications === 1);
        setSmsNotifications(data.smsNotifications === 1);
        setMaxTemperature(String(data.maxTemperature || 32));
        setMinPh(String(data.minPh || 6.0));
        setMaxPh(String(data.maxPh || 8.0));
        setMinDo(String(data.minDo || 5.0));
      } catch (err: any) {
        setError(err.message || "Failed to load settings");
      } finally {
        setLoading(false);
      }
    };

    fetchSettings();
  }, []);

  const handleSave = async () => {
    setSaving(true);
    setError("");
    setSaved(false);

    try {
      await api.updateSettings({
        farmName,
        location,
        phone,
        waterQualityAlerts: waterQualityAlerts ? 1 : 0,
        fishBehaviorAlerts: fishBehaviorAlerts ? 1 : 0,
        emailNotifications: emailNotifications ? 1 : 0,
        smsNotifications: smsNotifications ? 1 : 0,
        maxTemperature: parseFloat(maxTemperature),
        minPh: parseFloat(minPh),
        maxPh: parseFloat(maxPh),
        minDo: parseFloat(minDo),
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (err: any) {
      setError(err.message || "Failed to save settings");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <AppLayout title="Settings">
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout title="Settings">
      <div className="max-w-2xl space-y-8">
        {error && (
          <div className="p-4 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive">
            {error}
          </div>
        )}
        
        {saved && (
          <div className="p-4 rounded-lg bg-success/10 border border-success/20 text-success">
            Settings saved successfully!
          </div>
        )}

        {/* Profile */}
        <section className="glass-card rounded-xl p-6 space-y-4">
          <h3 className="text-sm font-semibold text-foreground">Profile</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label className="text-xs">Farm Name</Label>
              <Input value={farmName} onChange={(e) => setFarmName(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Email</Label>
              <Input value="farmer@aqua.com" disabled />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Location</Label>
              <Input value={location} onChange={(e) => setLocation(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Phone</Label>
              <Input value={phone} onChange={(e) => setPhone(e.target.value)} />
            </div>
          </div>
        </section>

        <Separator />

        {/* Alerts */}
        <section className="glass-card rounded-xl p-6 space-y-4">
          <h3 className="text-sm font-semibold text-foreground">Alert Preferences</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-foreground">Water quality alerts</p>
                <p className="text-xs text-muted-foreground">Get notified when sensor values are out of range</p>
              </div>
              <Switch checked={waterQualityAlerts} onCheckedChange={setWaterQualityAlerts} />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-foreground">Fish behavior alerts</p>
                <p className="text-xs text-muted-foreground">Alerts for abnormal fish behavior detection</p>
              </div>
              <Switch checked={fishBehaviorAlerts} onCheckedChange={setFishBehaviorAlerts} />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-foreground">Email notifications</p>
                <p className="text-xs text-muted-foreground">Receive alerts via email</p>
              </div>
              <Switch checked={emailNotifications} onCheckedChange={setEmailNotifications} />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-foreground">SMS notifications</p>
                <p className="text-xs text-muted-foreground">Receive critical alerts via SMS</p>
              </div>
              <Switch checked={smsNotifications} onCheckedChange={setSmsNotifications} />
            </div>
          </div>
        </section>

        <Separator />

        {/* Thresholds */}
        <section className="glass-card rounded-xl p-6 space-y-4">
          <h3 className="text-sm font-semibold text-foreground">Sensor Thresholds</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label className="text-xs">Max Temperature (°C)</Label>
              <Input 
                value={maxTemperature} 
                onChange={(e) => setMaxTemperature(e.target.value)} 
                type="number" 
                step="0.1" 
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Min pH</Label>
              <Input 
                value={minPh} 
                onChange={(e) => setMinPh(e.target.value)} 
                type="number" 
                step="0.1" 
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Max pH</Label>
              <Input 
                value={maxPh} 
                onChange={(e) => setMaxPh(e.target.value)} 
                type="number" 
                step="0.1" 
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Min DO (mg/L)</Label>
              <Input 
                value={minDo} 
                onChange={(e) => setMinDo(e.target.value)} 
                type="number" 
                step="0.1" 
              />
            </div>
          </div>
        </section>

        <button 
          onClick={handleSave}
          disabled={saving}
          className="px-6 py-2.5 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:opacity-90 transition-opacity disabled:opacity-50"
        >
          {saving ? "Saving..." : "Save Settings"}
        </button>
      </div>
    </AppLayout>
  );
};

export default SettingsPage;
