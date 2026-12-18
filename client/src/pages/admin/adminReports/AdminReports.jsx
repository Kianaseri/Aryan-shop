import { useState } from "react";
import { apiRequest } from "../../../utils/apiRequest";
import { formatPrice } from "../../../utils/formatPrice";
import JalaliDatePicker from "../../../components/jalaliDatePicker/JalaliDatePicker";
import "../adminManagement.css";
const today = new Date();
const iso = (date) => `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,"0")}-${String(date.getDate()).padStart(2,"0")}`;
const startDate = new Date(today); startDate.setDate(startDate.getDate()-29);
const jalali = (value) => value ? new Intl.DateTimeFormat("fa-IR-u-ca-persian",{year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date(`${value}T12:00:00`)) : "";
function AdminReports(){const [start,setStart]=useState(iso(startDate));const [end,setEnd]=useState(iso(today));const [report,setReport]=useState(null);const [loading,setLoading]=useState(false);const [error,setError]=useState("");
 async function generate(event){event.preventDefault();if(start>end){setError("تاریخ شروع نباید بعد از تاریخ پایان باشد.");return;}setLoading(true);setError("");try{const {ok,status,data}=await apiRequest(`admin/reports.php?start=${encodeURIComponent(start)}&end=${encodeURIComponent(end)}`);if(!ok)throw new Error(status===422?"بازه تاریخی معتبر نیست.":"تهیه گزارش انجام نشد.");setReport(data)}catch(e){setError(e.message)}finally{setLoading(false)}}
 const summary=report?.summary;const max=Math.max(1,...(report?.daily||[]).map(x=>Number(x.sales)));
 return <section className="admin-management"><div className="admin-management__heading"><div><h2>گزارش‌های فروشگاه</h2><p>گزارش عملکرد فروشگاه در بازه زمانی دلخواه</p></div></div>
 <form className="admin-management__date-form" onSubmit={generate}><JalaliDatePicker label="از تاریخ" value={start} max={end} onChange={setStart}/><JalaliDatePicker label="تا تاریخ" value={end} min={start} max={iso(today)} onChange={setEnd}/><button disabled={loading}>{loading?"در حال تهیه گزارش...":"تهیه گزارش"}</button></form>
 {error&&<p className="admin-management__error" role="alert">{error}</p>}
 {summary&&<><p className="admin-management__range">گزارش از {jalali(report.start)} تا {jalali(report.end)}</p><div className="admin-management__stats">{[["مجموع فروش تأییدشده",formatPrice(summary.sales)],["کل سفارش‌ها",Number(summary.orders_count).toLocaleString("fa-IR")],["سفارش‌های تأییدشده",Number(summary.confirmed_orders).toLocaleString("fa-IR")],["تحویل‌شده",Number(summary.delivered).toLocaleString("fa-IR")],["لغوشده",Number(summary.cancelled).toLocaleString("fa-IR")]].map(([k,v])=><article className="admin-management__stat" key={k}><span>{k}</span><strong>{v}</strong></article>)}</div>
 <div className="admin-management__grid"><section className="admin-management__panel admin-management__panel--wide"><h3>روند فروش روزانه</h3>{report.daily.length?<div className="admin-management__chart">{report.daily.map(item=><div className="admin-management__bar" key={item.day} title={`${jalali(item.day)}: ${formatPrice(item.sales)}`}><span style={{height:`${Math.max(3,Number(item.sales)/max*100)}%`}}></span><small>{jalali(item.day).slice(-5)}</small></div>)}</div>:<p className="admin-management__muted">در این بازه داده‌ای وجود ندارد.</p>}</section><section className="admin-management__panel"><h3>محصولات پرفروش این بازه</h3>{report.top_products.length?<ol className="admin-management__rank">{report.top_products.map((item,index)=><li key={`${item.product_name}-${index}`}><span>{item.product_name}</span><strong>{Number(item.quantity).toLocaleString("fa-IR")} عدد</strong></li>)}</ol>:<p className="admin-management__muted">فروشی ثبت نشده است.</p>}</section></div></>}
 </section>}
export default AdminReports;
