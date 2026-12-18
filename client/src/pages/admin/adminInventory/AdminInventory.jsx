import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../../../utils/apiRequest";
import "../adminManagement.css";
function AdminInventory() {
  const [items,setItems]=useState([]); const [summary,setSummary]=useState(null); const [q,setQ]=useState(""); const [search,setSearch]=useState(""); const [error,setError]=useState(""); const [loading,setLoading]=useState(true);
  useEffect(()=>{const controller=new AbortController();setLoading(true);apiRequest(`admin/inventory.php${q?`?q=${encodeURIComponent(q)}`:""}`,{signal:controller.signal}).then(({ok,data})=>{if(!ok)throw new Error("دریافت موجودی انبار انجام نشد");setItems(data.items);setSummary(data.summary);}).catch(e=>{if(e.name!=="AbortError")setError(e.message)}).finally(()=>{if(!controller.signal.aborted)setLoading(false)});return()=>controller.abort()},[q]);
  return <section className="admin-management"><div className="admin-management__heading"><div><h2>انبار و موجودی</h2><p>موجودی هر ترکیب سایز و رنگ محصولات</p></div></div>
    {summary&&<div className="admin-management__stats admin-management__stats--compact">{[["تعداد ترکیب‌ها",summary.variants],["موجودی کل",summary.stock],["موجودی کم",summary.low_stock],["ناموجود",summary.out_of_stock]].map(([k,v])=><article className="admin-management__stat" key={k}><span>{k}</span><strong>{Number(v).toLocaleString("fa-IR")}</strong></article>)}</div>}
    <form className="admin-management__filters" onSubmit={e=>{e.preventDefault();setQ(search.trim())}}><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="جستجوی محصول، رنگ یا سایز"/><button>جستجو</button></form>
    {loading?<p>در حال بارگذاری...</p>:error?<p>{error}</p>:items.length===0?<p className="admin-management__muted">موردی پیدا نشد.</p>:<div className="admin-management__table-wrap"><table><thead><tr><th>محصول</th><th>رنگ</th><th>سایز</th><th>موجودی</th><th>وضعیت</th><th>مدیریت</th></tr></thead><tbody>{items.map(item=><tr key={item.id}><td>{item.product_name}</td><td><span className="admin-management__color" style={{backgroundColor:item.color_hex}}></span>{item.color_name}</td><td>{item.size}</td><td>{Number(item.stock).toLocaleString("fa-IR")}</td><td><span className={`admin-management__stock ${Number(item.stock)===0?"is-empty":Number(item.stock)<=5?"is-low":""}`}>{Number(item.stock)===0?"ناموجود":Number(item.stock)<=5?"رو به اتمام":"موجود"}</span></td><td><Link to={`/admin/products/${item.product_id}`}>ویرایش محصول</Link></td></tr>)}</tbody></table></div>}
  </section>;
}
export default AdminInventory;
