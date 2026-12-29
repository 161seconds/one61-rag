import { useState } from 'react';
import Icon from './Icon.jsx';

const shipmentQuestions = ['Đơn hàng TRK0001617 hiện đang ở đâu?', 'Có bao nhiêu đơn đang chờ giao?', 'Đơn nào có báo cáo hư hỏng?'];
const policyQuestions = ['Quy trình đóng gói hàng dễ vỡ yêu cầu những vật tư gì?', 'Hàng hóa bị vỡ khi không mua bảo hiểm thì được bồi thường như thế nào?', 'Đơn TRK0001617 bị trễ giao, theo chính sách tôi có được bồi thường cước không?'];
const fileTypes = [['PDF', '#b3362b'], ['DOCX', '#2457a6'], ['TXT', '#5b6470'], ['MD', '#3f4650'], ['CSV', '#1f7a45'], ['JSON', '#8a5a00']];

function Feature({ title, text, children }) {
  return <section className="grid items-center gap-x-16 gap-y-7 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
    <div><h2 className="text-[28px] leading-tight font-semibold tracking-[-.02em] phone:text-2xl">{title}</h2><p className="mt-3 max-w-[44ch] leading-relaxed text-muted">{text}</p></div>
    {children}
  </section>;
}

export default function Landing({ prompts, onAsk, onOpen, onDocuments }) {
  const [question, setQuestion] = useState('');

  return <main className="relative min-h-0 flex-1 overflow-y-auto [scrollbar-width:none]">
    <div className="flex min-h-[86%] flex-col items-center justify-center px-5 pt-14 pb-20 phone:pt-9 phone:pb-12">
      <h1 className="text-center text-[clamp(34px,5.2vw,68px)] leading-[1.12] font-semibold tracking-[-.035em] text-balance text-wall-ink">Kiện hàng đang ở đâu?<br />Cứ hỏi One61.</h1>
      <p className="mt-5 max-w-[64ch] text-center text-[17px] leading-relaxed text-pretty text-wall-ink phone:text-base">Tra vận đơn, quy trình và tài liệu của bạn bằng tiếng Việt.</p>

      <div className="mt-10 w-full max-w-170 overflow-hidden rounded-2xl bg-glass shadow-window backdrop-blur-2xl phone:mt-8">
        <form className="vt-composer flex items-center gap-3 px-5 py-3.5 focus-within:bg-surface phone:px-4" onSubmit={event => { event.preventDefault(); if (question.trim()) onAsk(question.trim()); else onOpen(); }}>
          <Icon name="search" size={24} className="text-muted" />
          <input className="min-w-0 flex-1 bg-transparent py-1.5 text-xl outline-none placeholder:text-muted phone:text-base" value={question} onChange={event => setQuestion(event.target.value)} maxLength={12000} placeholder="Hỏi về vận đơn…" aria-label="Câu hỏi cho One61" />
          <button className="shrink-0 rounded-lg bg-accent px-4 py-2.5 text-sm font-medium text-white hover:bg-accent-hover">{question.trim() ? 'Mở câu hỏi' : 'Mở One61'}</button>
        </form>
        <ul className="border-t border-line p-2">{prompts.map(prompt => <li key={prompt.text}><button className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-[15px] leading-snug hover:bg-accent hover:text-white" onClick={() => onAsk(prompt.text)}><Icon name={prompt.icon} size={20} /><span className="min-w-0">{prompt.text}</span></button></li>)}</ul>
      </div>
    </div>

    <div className="bg-surface px-6 py-24 phone:px-5 phone:py-14">
      <div className="mx-auto flex max-w-265 flex-col gap-28 text-base phone:gap-18">
        <Feature title="Hỏi thẳng vào dữ liệu kho" text="Đưa mã vận đơn hoặc hỏi tổng quát. One61 tra giao hàng, hải quan, chuyến bay và báo cáo hư hỏng.">
          <div className="flex flex-col items-end gap-2.5">{shipmentQuestions.map(text => <button key={text} className="max-w-[90%] rounded-[20px] rounded-br-md bg-accent px-4.5 py-2.5 text-left text-white hover:bg-accent-hover" onClick={() => onAsk(text)}>{text}</button>)}</div>
        </Feature>
        <Feature title="Tìm đúng quy định cần áp dụng" text="One61 đọc chính sách và quy trình, rồi trả lời kèm nguồn khi có. Câu hỏi cần cả quy định lẫn dữ liệu vận đơn cũng được.">
          <ul className="divide-y divide-line border-y border-line">{policyQuestions.map(text => <li key={text}><button className="flex w-full items-start gap-4 py-4 text-left leading-relaxed hover:text-soft-ink" onClick={() => onAsk(text)}><Icon name="shield" size={20} className="mt-0.75 text-muted" /><span>{text}</span></button></li>)}</ul>
        </Feature>
        <Feature title="Thêm tài liệu của bạn" text="Tải tệp lên rồi hỏi trên chính nội dung đó. Mỗi tệp tối đa 25 MB và chỉ dùng trong cuộc trò chuyện bạn đã thêm.">
          <div className="rounded-2xl bg-raised px-6 py-8">
            <ul className="grid grid-cols-6 gap-3 phone:grid-cols-3 phone:gap-y-6" aria-label="Định dạng hỗ trợ">{fileTypes.map(([type, color]) => <li key={type} className="flex justify-center"><span className="flex h-19 w-15 items-end justify-center rounded-md rounded-tr-[18px] bg-white pb-2.5 text-[13px] font-semibold shadow-[0_1px_3px_#0003]" style={{ color }}>{type}</span></li>)}</ul>
            <button className="mx-auto mt-8 flex items-center gap-2 rounded-lg bg-accent px-4 py-2.5 text-sm font-medium text-white hover:bg-accent-hover" onClick={onDocuments}><Icon name="folder" size={18} />Mở Tài liệu</button>
          </div>
        </Feature>
        <footer className="flex flex-wrap items-center justify-between gap-5 border-t border-line pt-8 text-sm text-muted"><p className="max-w-[60ch] leading-relaxed">Lịch sử trò chuyện lưu trên trình duyệt này. AI có thể mắc lỗi, hãy kiểm tra thông tin quan trọng.</p><button className="font-medium text-soft-ink underline underline-offset-4" onClick={onOpen}>Mở One61</button></footer>
      </div>
    </div>
  </main>;
}
