let DisplayFileName="";
let DisplayFileContents=null;
const fileInput=document.getElementById("fileInput");
const dropZone=document.getElementById("dropZone");
const errorBox=document.getElementById("error");
const rawBox=document.getElementById("raw");
const saveBtn=document.getElementById("saveBtn");
const typeBox=document.getElementById("type");
const displayBox=document.getElementById("display");
const Visuals={table:RenderTable};
async function LoadFile(file)
{
  errorBox.textContent="";
  if(!file.name.toLowerCase().endsWith(".json")&&file.type!=="application/json")
  {
    errorBox.textContent="Please select or upload a json file";
    return;
  }
  let parsed;
  try
  {
    parsed=JSON.parse(await file.text());
  }
  catch(err)
  {
    errorBox.textContent=`Invalid JSON in ${file.name}: ${err.message}`;
    return;
  }
  DisplayFileName=file.name;
  CompareFiles(DisplayFileContents,parsed);
}
function CompareFiles(oldContents,newContents)
{
  if(JSON.stringify(oldContents)!==JSON.stringify(newContents))
  {
    OnUpdate(newContents);
  }
}
function OnUpdate(newContents)
{
  DisplayFileContents=newContents;
  rawBox.textContent=JSON.stringify(newContents,null,2);
  Render(newContents);
}
function GetVisual(data)
{
  const fallback=Visuals[Settings.DefaultVisual]?Settings.DefaultVisual:"table";
  if(data===null||typeof data!=="object")
  {
    return {type:fallback,body:data};
  }
  const keys=Object.keys(data);
  if(keys.length===1&&Visuals[keys[0].toLowerCase()])
  {
    return {type:keys[0].toLowerCase(),body:data[keys[0]]};
  }
  return {type:fallback,body:data};
}
function Render(data)
{
  const visual=GetVisual(data);
  typeBox.textContent=visual.type;
  displayBox.replaceChildren(Visuals[visual.type](visual.body));
}
function FormatCell(value)
{
  if(value!==null&&typeof value==="object")return JSON.stringify(value);
  return String(value);
}
function MakeCell(tag,text)
{
  const cell=document.createElement(tag);
  cell.textContent=text;
  return cell;
}
function RenderTable(body)
{
  if(body===null||typeof body!=="object")
  {
    const message=document.createElement("p");
    message.textContent="Table data must be an object of sections.";
    return message;
  }
  const table=document.createElement("table");
  const thead=document.createElement("thead");
  const tbody=document.createElement("tbody");
  for(const [section,entries] of Object.entries(body))
  {
    const cells=(entries!==null&&typeof entries==="object")?Object.entries(entries):[[section,entries]];
    const row=document.createElement("tr");
    if(section.toLowerCase()==="header")
    {
      for(const [key] of cells)row.appendChild(MakeCell("th",key));
      thead.appendChild(row);
    }
    else
    {
      row.appendChild(MakeCell("th",section));
      for(const [,value] of cells)row.appendChild(MakeCell("td",FormatCell(value)));
      tbody.appendChild(row);
    }
  }
  if(thead.children.length)table.appendChild(thead);
  table.appendChild(tbody);
  return table;
}
function SaveFile()
{
  if(DisplayFileContents===null)return;
  const text=JSON.stringify(DisplayFileContents,null,2);
  if(Settings.WebSaveFile)
  {
    try
    {
      localStorage.setItem("JsonVis:"+DisplayFileName,text);
    }
    catch(err)
    {
      errorBox.textContent="Couldn't save to browser storage.";
    }
  }
  else
  {
    const url=URL.createObjectURL(new Blob([text],{type:"application/json"}));
    const link=document.createElement("a");
    link.href=url;
    link.download=DisplayFileName||"data.json";
    link.click();
    URL.revokeObjectURL(url);
  }
}
fileInput.addEventListener("change",()=>{if(fileInput.files[0])LoadFile(fileInput.files[0]);fileInput.value="";});
dropZone.addEventListener("dragover",(e)=>e.preventDefault());
dropZone.addEventListener("drop",(e)=>{e.preventDefault();if(e.dataTransfer.files[0])LoadFile(e.dataTransfer.files[0]);});
window.addEventListener("dragover",(e)=>e.preventDefault());
window.addEventListener("drop",(e)=>e.preventDefault());
saveBtn?.addEventListener("click",SaveFile);
const webSave=document.getElementById("webSave");
if(webSave)
{
  webSave.checked=Settings.WebSaveFile;
  webSave.addEventListener("change",()=>{SetSetting("WebSaveFile",webSave.checked);});
}
