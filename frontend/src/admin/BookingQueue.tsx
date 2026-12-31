import React, { useEffect, useState } from 'react';
import { apiFetch } from '../client';

type Order = {
  id:string; email:string; phone_number:string; tour_title:string;
  booking_date:string; people_count:number; total_price:number; status:string;
};
const labels:Record<string,string> = {
  pending:'Ожидает решения', approved:'Подтверждена', rejected:'Отклонена', cancelled:'Отменена'
};

export default function BookingQueue() {
  const [rows,setRows] = useState<Order[]>([]);
  const [error,setError] = useState('');
  async function load() {
    try {
      const res = await apiFetch('/api/v1/bookings?all=true');
      if(!res.ok) throw Error();
      setRows(await res.json());
      setError('');
    } catch {setError('Не удалось получить заявки');}
  }
  useEffect(()=>{void load();},[]);
  async function decide(id:string, action:string) {
    try {
      const res = await apiFetch('/api/v1/bookings/'+id+'/'+action,{method:'POST'});
      if(!res.ok) throw Error();
      await load();
    } catch {setError('Не удалось изменить заявку. Обновите список.');}
  }
  return <section style={{padding:32,background:'white',color:'#163448',overflow:'auto'}}>
    <h2>Заявки на туры</h2>
    <button onClick={load}>Обновить</button>
    <p role="status">{error || (!rows.length && 'Заявок пока нет')}</p>
    {rows.map(o=><article key={o.id} style={{padding:'20px 0',borderBottom:'1px solid #d5dee4'}}>
      <strong>{o.tour_title} · {o.booking_date} · {o.people_count} чел. · {o.total_price} ₽</strong>
      <p>{o.email} · {o.phone_number} · {labels[o.status] || 'Обрабатывается'}</p>
      {o.status==='pending' && <>
        <button onClick={()=>decide(o.id,'approve')}>Подтвердить</button>
        <button onClick={()=>decide(o.id,'reject')}>Отклонить</button>
      </>}
    </article>)}
  </section>;
}
