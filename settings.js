const SettingsKey="JsonVisSettings";
const DefaultSettings={WebSaveFile:false,DefaultVisual:"table"};
const Settings={...DefaultSettings};
function LoadSettings()
{
  try
  {
    const saved=JSON.parse(localStorage.getItem(SettingsKey));
    if(saved&&typeof saved==="object")
    {
      for(const key in DefaultSettings)
      {
        if(typeof saved[key]===typeof DefaultSettings[key])
        {
          Settings[key]=saved[key];
        }
      }
    }
  }
  catch(err)
  {
    console.error("Couldn't load settings:",err);
  }
}
function SaveSettings()
{
  try
  {
    localStorage.setItem(SettingsKey,JSON.stringify(Settings));
    return true;
  }
  catch(err)
  {
    console.error("Couldn't save settings:",err);
    return false;
  }
}
function SetSetting(name,value)
{
  if(!Object.hasOwn(DefaultSettings,name)||typeof value!==typeof DefaultSettings[name])return false;
  Settings[name]=value;
  return SaveSettings();
}
function ResetSettings()
{
  Object.assign(Settings,DefaultSettings);
  try
  {
    localStorage.removeItem(SettingsKey);
  }
  catch(err)
  {
    console.error("Couldn't reset settings:",err);
  }
}
LoadSettings();
