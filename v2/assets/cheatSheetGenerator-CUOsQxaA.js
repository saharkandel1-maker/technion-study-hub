import{L as M,O as S,N as j}from"./index-s7jCOrlQ.js";import{t as m}from"./mathTypeset-DhaFfl8G.js";function c(e){return String(e||"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function I(e){var x,k;const{courseId:n,courseName:l,mode:s,allTheorems:b,snapshot:r,corePack:h,now:o=new Date}=e,f=M(n,r.midtermScopes,h),d=s==="midterm"?f.scope:null,$=s==="midterm"?S(f.scope.includedLectures):"כל חומר הסמסטר (מועד א׳/ב׳)",w=s==="midterm"?f.scope.excludedTopics||[]:[],y=b.filter(t=>t.courseId!==n?!1:s==="final"?!0:d?j(t,d):!0).map(t=>({...t,mastered:!!r.bankDone[t.id]})).sort((t,i)=>{const p=t.lec??99,u=i.lec??99;return p!==u?p-u:t.title.localeCompare(i.title,"he")}),g=new Map;for(const t of Object.values(r.quizStats||{})){if(!t||t.courseId!==n)continue;const i=(t.set||t.q||"נושא כללי").trim().slice(0,60),p=g.get(i)||{ok:0,bad:0};p.ok+=Number(t.ok)||0,p.bad+=Number(t.bad)||0,g.set(i,p)}const v=Array.from(g.entries()).map(([t,{ok:i,bad:p}])=>{const u=i+p;return{label:t,ok:i,bad:p,accuracyPct:u>0?Math.round(i/u*100):100}}).filter(t=>t.bad>0&&t.accuracyPct<80).sort((t,i)=>t.accuracyPct-i.accuracyPct||i.bad-t.bad).slice(0,6),z=(r.mistakes||[]).filter(t=>t.courseId===n&&!t.resolved).slice(0,12),a=(k=(x=h==null?void 0:h.examPrepConfig)==null?void 0:x[n])==null?void 0:k[s],T=((a==null?void 0:a.checklist)||[]).filter(t=>{if(s==="final"||!d||d.includedLectures.length===0)return!0;const i=Math.max(...d.includedLectures);return t.lec<=i}).map(t=>({id:t.id,text:t.text,done:!!r.examChecks[t.id]})),L=n==="01040042"&&s==="midterm"&&(!(d!=null&&d.includedLectures.length)||Math.max(...d.includedLectures)<=14);return{courseId:n,courseName:l,mode:s,scopeLabel:$,excludedTopics:w,generatedDateHe:o.toLocaleDateString("he-IL"),examTitle:(a==null?void 0:a.title)||`${s==="midterm"?"דף הכנה לבוחן אמצע":"דף הכנה למבחן סוף"} — ${l}`,examDate:a==null?void 0:a.date,rules:(a==null?void 0:a.rules)||[],checklist:T,theorems:y,weakTopics:v,openMistakes:z,calcPreMidtermGuardActive:L}}function C(e){const n=e.mode==="midterm"?"בוחן אמצע":"מבחן סוף",l=e.theorems.filter(o=>!o.mastered).length,s=e.rules.length>0?`<section class="sheet-box">
          <h2>דגשים וכללי המבחן</h2>
          <ul>${e.rules.map(o=>`<li>${m(o)}</li>`).join("")}</ul>
        </section>`:"",b=e.openMistakes.length>0||e.weakTopics.length>0?`<section class="sheet-box warn-box">
          <h2>נקודות חיזוק אישיות ויומן טעויות</h2>
          ${e.weakTopics.length>0?`<div class="subhead">נושאים שדורשים חזרה מהתרגול שלך:</div>
                 <div class="chips">${e.weakTopics.map(o=>`<span class="chip chip-warn">${c(o.label)} · ${o.accuracyPct}% הצלחה (${o.ok}/${o.ok+o.bad})</span>`).join("")}</div>`:""}
          ${e.openMistakes.length>0?`<div class="subhead" style="margin-top:8px">טעויות פתוחות לשים לב אליהן בבחינה:</div>
                 <ul>${e.openMistakes.map(o=>`<li><strong>${m(o.topic)}</strong> — ${m(o.lesson)}</li>`).join("")}</ul>`:""}
        </section>`:"",r=e.checklist.length>0?`<section class="sheet-box">
          <h2>צ׳קליסט מוכנות לפני הבחינה</h2>
          <ul class="checklist">${e.checklist.map(o=>`<li class="${o.done?"done":""}"><span class="chk">${o.done?"✓":"○"}</span> <span>${m(o.text)}</span></li>`).join("")}</ul>
        </section>`:"",h=e.theorems.length>0?`<section>
          <h2 class="sec-title">משפטים, הגדרות ומלכודות בוחן (${e.theorems.length} פריטים${l>0?` · ${l} לחיזוק`:""})</h2>
          <div class="thm-grid">
            ${e.theorems.map(o=>`<article class="thm-card ${o.mastered?"mastered":"focus"}">
                  <div class="thm-head">
                    <span class="kind">${c(o.kind)}</span>
                    ${o.lec?`<span class="meta">הרצאה ${o.lec}</span>`:""}
                    <span class="meta">${o.mastered?"שולט ✓":"לחיזוק"}</span>
                  </div>
                  <h3>${m(o.title)}</h3>
                  <div class="thm-body">${m(o.body)}</div>
                  ${o.trap?`<div class="thm-trap"><strong>מלכודת בוחן:</strong> ${m(o.trap)}</div>`:""}
                </article>`).join("")}
          </div>
        </section>`:'<section class="sheet-box"><p>אין עדיין משפטים משויכים לטווח הנבחר בקורס זה. ניתן להוסיף משפטים דרך מאגר המשפטים או סטודיו חבילות הלימוד.</p></section>';return`<!doctype html>
<html lang="he" dir="rtl">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${c(e.examTitle)} — דף הכנה</title>
  <style>
    @page { size: A4; margin: 14mm; }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: system-ui, -apple-system, "Segoe UI", Arial, sans-serif;
      color: #111827;
      background: #f8fafc;
      line-height: 1.55;
      font-size: 13px;
    }
    .toolbar {
      position: sticky;
      top: 0;
      z-index: 10;
      background: #111827;
      color: #f9fafb;
      padding: 10px 18px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 12px;
      flex-wrap: wrap;
    }
    .toolbar button {
      background: #2563eb;
      color: #fff;
      border: none;
      border-radius: 8px;
      padding: 8px 14px;
      font-size: 13px;
      font-weight: 700;
      cursor: pointer;
    }
    .toolbar button.sec {
      background: #374151;
    }
    .page {
      max-width: 900px;
      margin: 18px auto 36px;
      background: #ffffff;
      border: 1px solid #e5e7eb;
      border-radius: 12px;
      padding: 24px 28px;
    }
    header {
      border-bottom: 2px solid #111827;
      padding-bottom: 12px;
      margin-bottom: 16px;
    }
    header h1 {
      margin: 0 0 6px;
      font-size: 20px;
    }
    .badges {
      display: flex;
      gap: 8px;
      flex-wrap: wrap;
      font-size: 12px;
    }
    .badge {
      background: #eff6ff;
      color: #1d4ed8;
      border: 1px solid #bfdbfe;
      padding: 2px 8px;
      border-radius: 999px;
      font-weight: 600;
    }
    .badge-warn {
      background: #fef3c7;
      color: #92400e;
      border-color: #fde68a;
    }
    .sheet-box {
      border: 1px solid #e5e7eb;
      border-radius: 9px;
      padding: 12px 14px;
      margin-bottom: 14px;
      background: #f9fafb;
      break-inside: avoid;
    }
    .warn-box {
      background: #fffbeb;
      border-color: #fcd34d;
    }
    .sheet-box h2, .sec-title {
      margin: 0 0 8px;
      font-size: 15px;
      color: #0f172a;
    }
    .subhead { font-weight: 700; font-size: 12.5px; margin-bottom: 4px; }
    ul { margin: 4px 0 0; padding-inline-start: 20px; }
    li { margin-bottom: 4px; }
    .checklist { list-style: none; padding-inline-start: 0; }
    .checklist li { display: flex; gap: 8px; align-items: baseline; }
    .checklist li.done { color: #6b7280; text-decoration: line-through; }
    .chk { font-weight: 700; color: #2563eb; }
    .chips { display: flex; gap: 6px; flex-wrap: wrap; }
    .chip {
      font-size: 11.5px;
      padding: 3px 8px;
      border-radius: 6px;
      background: #fff;
      border: 1px solid #d1d5db;
    }
    .chip-warn { border-color: #f59e0b; color: #92400e; }
    .thm-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 10px;
    }
    .thm-card {
      border: 1px solid #d1d5db;
      border-radius: 8px;
      padding: 10px 12px;
      background: #ffffff;
      break-inside: avoid;
    }
    .thm-card.focus { border-right: 4px solid #2563eb; }
    .thm-card.mastered { border-right: 4px solid #10b981; }
    .thm-head {
      display: flex;
      gap: 6px;
      align-items: center;
      font-size: 11px;
      color: #4b5563;
      margin-bottom: 4px;
    }
    .kind {
      background: #f3f4f6;
      padding: 1px 6px;
      border-radius: 4px;
      font-weight: 700;
      color: #111827;
    }
    .thm-card h3 { margin: 0 0 4px; font-size: 13.5px; }
    .thm-body { font-size: 12.5px; color: #1f2937; }
    .thm-trap {
      margin-top: 6px;
      padding: 5px 8px;
      border-radius: 6px;
      background: #fef2f2;
      color: #991b1b;
      font-size: 12px;
    }
    .math-inline { direction: ltr; unicode-bidi: isolate; display: inline-block; font-family: "Cambria Math", "Times New Roman", serif; }
    .math-frac { display: inline-flex; flex-direction: column; align-items: center; vertical-align: middle; margin: 0 2px; font-size: 0.9em; line-height: 1.1; }
    .math-frac .num { border-bottom: 1px solid currentColor; padding: 0 3px; }
    .math-frac .den { padding: 0 3px; }
    .math-lim { display: inline-flex; flex-direction: column; align-items: center; vertical-align: middle; line-height: 1; margin: 0 3px; }
    .math-lim-sub { font-size: 0.72em; }
    .math-sqrt { display: inline-flex; align-items: center; }
    .math-sqrt-rad { border-top: 1px solid currentColor; padding: 0 2px; }
    @media print {
      body { background: #fff; font-size: 11.5px; }
      .toolbar { display: none !important; }
      .page { max-width: none; margin: 0; border: none; border-radius: 0; padding: 0; }
    }
    @media (max-width: 720px) {
      .thm-grid { grid-template-columns: 1fr; }
    }
  </style>
</head>
<body>
  <div class="toolbar">
    <div><strong>Technion Hub</strong> · דף הכנה מותאם אישית (${c(n)})</div>
    <div style="display:flex;gap:8px">
      <button onclick="window.print()">הדפס / שמור כקובץ להדפסה</button>
      <button class="sec" onclick="window.close()">סגור חלון</button>
    </div>
  </div>
  <main class="page">
    <header>
      <h1>${c(e.examTitle)}</h1>
      <div class="badges">
        <span class="badge">${c(e.courseName)} (${c(e.courseId)})</span>
        <span class="badge">חומר כלול: ${c(e.scopeLabel)}</span>
        ${e.examDate?`<span class="badge">תאריך בחינה: ${c(e.examDate)}</span>`:""}
        <span class="badge">הופק בתאריך ${c(e.generatedDateHe)}</span>
        ${e.calcPreMidtermGuardActive?'<span class="badge badge-warn">ללא לופיטל וללא אינטגרלים</span>':""}
        ${e.excludedTopics.length>0?`<span class="badge badge-warn">מוחרגים מהבוחן: ${c(e.excludedTopics.join(", "))}</span>`:""}
      </div>
    </header>
    ${s}
    ${b}
    ${r}
    ${h}
  </main>
</body>
</html>`}function P(e){if(typeof window>"u")return!1;const n=C(e),l=window.open("","_blank");if(l)return l.document.open(),l.document.write(n),l.document.close(),!0;try{const s=new Blob([n],{type:"text/html;charset=utf-8"}),b=URL.createObjectURL(s),r=document.createElement("a");return r.href=b,r.download=`study_sheet_${e.courseId}_${e.mode}.html`,r.click(),setTimeout(()=>URL.revokeObjectURL(b),4e3),!0}catch{return!1}}export{I as b,P as o};
