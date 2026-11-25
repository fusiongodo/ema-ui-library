/* Questionnaires by diagnosis (25 Nov 2026): the app picks the validated questionnaires from the diagnosis and asks them on a
   fixed rhythm. One question per screen, original order and answer scales; a tap on an answer moves on, the last answer opens
   the result (score in one line, what it means, next due). × and Done close the sheets back to the plan (checkins/q-plan*).
   Wording sources: RAND-36 from RAND's own page (rand.org, MOS 36-Item Short Form Survey Instrument, fetched 25 Nov 2026);
   CFQ-11, FSS-9, mMRC, Bell, PCFS v2, EQ-5D-5L (UK English), DSQ-PEM, PSQI from the original forms in
   mecfs-outcome-measures/instruments/forms. MFI-20 Mental fatigue items confirmed against the form and PMC2801470 Table 4 by the Instruments review (25 Nov 2026).
   Review fixes 25 Nov 2026 (Instruments chat): DSQ-PEM criterion, CFQ-11 bimodal + subscores, PSQI instructions and 5j only
   with a reason, EQ VAS without a preset value + end labels, PCFS instructions, DSQ 0–4 numbers, rights notices on the results.
   Dummy: scores on the result screens are sample values. Today in the dummy: Wed 25 Nov 2026. */
(()=>{
  const CHECK = l => ({t:"note", l:`<span class="wcheck">${l===true ? "Wording to check" : l}</span>`});
  const HOW = ["All of the time","Most of the time","A good bit of the time","Some of the time","A little of the time","None of the time"];
  const WEEK4 = ["Not during the past month","Less than once a week","Once or twice a week","Three or more times a week"];
  const range = (a,b,step=1,f=String) => { const o=[]; for(let v=a; v<=b+1e-9; v+=step) o.push(f(v)); return o; };
  const hh = range(0,23), mm = range(0,55,5,m=>String(m).padStart(2,"0"));

  /* RAND-36: exact RAND wording and answer order */
  const R_LIM = "The following items are about activities you might do during a typical day. Does your health now limit you in these activities? If so, how much?";
  const R_PHYS = "During the past 4 weeks, have you had any of the following problems with your work or other regular daily activities as a result of your physical health?";
  const R_EMO = "During the past 4 weeks, have you had any of the following problems with your work or other regular daily activities as a result of any emotional problems (such as feeling depressed or anxious)?";
  const R_FEEL = "These questions are about how you feel and how things have been with you during the past 4 weeks. For each question, please give the one answer that comes closest to the way you have been feeling. How much of the time during the past 4 weeks …";
  const R_TF = "How TRUE or FALSE is each of the following statements for you.";
  const LIM = ["Yes, limited a lot","Yes, limited a little","No, not limited at all"], YN = ["Yes","No"];
  const TF = ["Definitely true","Mostly true","Don't know","Mostly false","Definitely false"];
  const rand = [
    {q:"In general, would you say your health is:", a:["Excellent","Very good","Good","Fair","Poor"]},
    {q:"Compared to one year ago, how would you rate your health in general now?", a:["Much better now than one year ago","Somewhat better now than one year ago","About the same","Somewhat worse now than one year ago","Much worse now than one year ago"]},
    ...["Vigorous activities, such as running, lifting heavy objects, participating in strenuous sports",
        "Moderate activities, such as moving a table, pushing a vacuum cleaner, bowling, or playing golf",
        "Lifting or carrying groceries","Climbing several flights of stairs","Climbing one flight of stairs",
        "Bending, kneeling, or stooping","Walking more than a mile","Walking several blocks","Walking one block",
        "Bathing or dressing yourself"].map(q=>({s:R_LIM, q, a:LIM})),
    ...["Cut down the amount of time you spent on work or other activities","Accomplished less than you would like",
        "Were limited in the kind of work or other activities","Had difficulty performing the work or other activities (for example, it took extra effort)"].map(q=>({s:R_PHYS, q, a:YN})),
    ...["Cut down the amount of time you spent on work or other activities","Accomplished less than you would like",
        "Didn't do work or other activities as carefully as usual"].map(q=>({s:R_EMO, q, a:YN})),
    {q:"During the past 4 weeks, to what extent has your physical health or emotional problems interfered with your normal social activities with family, friends, neighbors, or groups?", a:["Not at all","Slightly","Moderately","Quite a bit","Extremely"]},
    {q:"How much bodily pain have you had during the past 4 weeks?", a:["None","Very mild","Mild","Moderate","Severe","Very severe"]},
    {q:"During the past 4 weeks, how much did pain interfere with your normal work (including both work outside the home and housework)?", a:["Not at all","A little bit","Moderately","Quite a bit","Extremely"]},
    ...["Did you feel full of pep?","Have you been a very nervous person?","Have you felt so down in the dumps that nothing could cheer you up?",
        "Have you felt calm and peaceful?","Did you have a lot of energy?","Have you felt downhearted and blue?","Did you feel worn out?",
        "Have you been a happy person?","Did you feel tired?"].map(q=>({s:R_FEEL, q, a:HOW})),
    {q:"During the past 4 weeks, how much of the time has your physical health or emotional problems interfered with your social activities (like visiting with friends, relatives, etc.)?", a:["All of the time","Most of the time","Some of the time","A little of the time","None of the time"]},
    ...["I seem to get sick a little easier than other people","I am as healthy as anybody I know","I expect my health to get worse","My health is excellent"].map(q=>({s:R_TF, q, a:TF})),
  ];

  /* CFQ-11 (Chalder): original form */
  const C_S = "We would like to know more about any problems you have had with feeling tired, weak or lacking in energy in the last month. If you have been feeling tired for a long while, then compare yourself to how you felt when you were last well.";
  const C_A = ["Less than usual","No more than usual","More than usual","Much more than usual"];
  const cfq = [...["Do you have problems with tiredness?","Do you need to rest more?","Do you feel sleepy or drowsy?","Do you have problems starting things?",
    "Do you lack energy?","Do you have less strength in your muscles?","Do you feel weak?","Do you have difficulties concentrating?",
    "Do you make slips of the tongue when speaking?","Do you find it more difficult to find the right word?"].map(q=>({s:C_S, q, a:C_A})),
    {s:C_S, q:"How is your memory?", a:["Better than usual","No worse than usual","Worse than usual","Much worse than usual"]}];

  /* PSQI: original form, items 1–10 (10a–e are answered by a bed partner and are not scored: left out) */
  const P_S = "During the past month";
  const P5 = "During the past month, how often have you had trouble sleeping because you …";
  const psqi = [
    {s:"The following questions relate to your usual sleep habits during the past month only. Your answers should indicate the most accurate reply for the majority of days and nights in the past month. Please answer all questions.", q:"During the past month, what time have you usually gone to bed at night?", n:"Bed time", wheel:{sep:":", cols:[{items:hh, on:23},{items:mm, on:0}]}},
    {q:"During the past month, how long (in minutes) has it usually taken you to fall asleep each night?", n:"Number of minutes", wheel:{cols:[{items:range(0,180,5), on:6}]}},
    {q:"During the past month, what time have you usually gotten up in the morning?", n:"Getting up time", wheel:{sep:":", cols:[{items:hh, on:8},{items:mm, on:0}]}},
    {q:"During the past month, how many hours of actual sleep did you get at night? (This may be different than the number of hours you spent in bed.)", n:"Hours of sleep per night", wheel:{cols:[{items:range(0,14,0.5), on:12}]}},
    ...["Cannot get to sleep within 30 minutes","Wake up in the middle of the night or early morning","Have to get up to use the bathroom",
        "Cannot breathe comfortably","Cough or snore loudly","Feel too cold","Feel too hot","Had bad dreams","Have pain"].map((q,i)=>({s:(i ? "" : "For each of the remaining questions, check the one best response. Please answer all questions. ") + P5, q, a:WEEK4})),
    {s:P5, q:"Other reason(s), please describe", field:true, n:"How often during the past month have you had trouble sleeping because of this?", a:WEEK4},
    {q:"During the past month, how would you rate your sleep quality overall?", a:["Very good","Fairly good","Fairly bad","Very bad"]},
    {q:`During the past month, how often have you taken medicine to help you sleep (prescribed or "over the counter")?`, a:WEEK4},
    {q:"During the past month, how often have you had trouble staying awake while driving, eating meals, or engaging in social activity?", a:WEEK4},
    {q:"During the past month, how much of a problem has it been for you to keep up enough enthusiasm to get things done?", a:["No problem at all","Only a very slight problem","Somewhat of a problem","A very big problem"]},
    {q:"Do you have a bed partner or room mate?", a:["No bed partner or room mate","Partner/room mate in other room","Partner in same room, but not same bed","Partner in same bed"]},
  ];

  /* FSS-9: original form */
  const F_S = "This refers to your usual way of life within the last week. 1 indicates “strongly disagree” and 7 indicates “strongly agree”.";
  const F_A = ["1 · Strongly disagree","2","3","4","5","6","7 · Strongly agree"];
  const fss = ["My motivation is lower when I am fatigued.","Exercise brings on my fatigue.","I am easily fatigued.",
    "Fatigue interferes with my physical functioning.","Fatigue causes frequent problems for me.","My fatigue prevents sustained physical functioning.",
    "Fatigue interferes with carrying out certain duties and responsibilities.","Fatigue is among my most disabling symptoms.",
    "Fatigue interferes with my work, family or social life."].map(q=>({s:F_S, q, a:F_A}));

  /* DSQ-PEM (items 1–5, frequency and severity, past 6 months): original form; item 2 completed from the repo card */
  const D_F = ["0 · None of the time","1 · A little of the time","2 · About half the time","3 · Most of the time","4 · All of the time"];
  const D_V = ["0 · Symptom not present","1 · Mild","2 · Moderate","3 · Severe","4 · Very severe"];
  const dsq = ["Dead, heavy feeling after starting to exercise","Next day soreness or fatigue after non-strenuous, everyday activities",
    "Mentally tired after the slightest effort","Minimum exercise makes you physically tired","Physically drained or sick after mild activity"]
    .flatMap((q,i)=>[{s:(i ? "" : "For each symptom below, please circle one number for frequency and one number for severity. ") + "Throughout the past 6 months, how often have you had this symptom?", q, a:D_F},
                 {s:"Throughout the past 6 months, how much has this symptom bothered you?", q, a:D_V}]);   // item 2 confirmed by the Instruments review

  /* mMRC: grades from the original table; the question line above them is ours */
  const mmrc = [{q:"Which describes your breathlessness best?", chk:"Question line: our own wording", a:["I only get breathless with strenuous exercise",
    "I get short of breath when hurrying on level ground or walking up a slight hill",
    "On level ground, I walk slower than people of my age because of breathlessness, or I have to stop for breath when walking at my own pace on the level",
    "I stop for breath after walking about 100 yards or after a few minutes on level ground",
    "I am too breathless to leave the house or I am breathless when dressing/undressing"]}];

  /* Bell (CFIDS Disability Scale): original form, 100 down to 0 */
  const bell = [{q:"Please circle the number of the statement that best describes your level of physical function.", a:[
    "100 · No symptoms at rest; no symptoms with exercise; normal overall activity level; able to work full-time without difficulty.",
    "90 · No symptoms at rest; mild symptoms with activity; normal overall activity level; able to work full-time without difficulty.",
    "80 · Mild symptoms at rest; symptoms worsened by exertion; minimal activity restriction noted for activities requiring exertion only; able to work full-time with difficulty in jobs requiring exertion.",
    "70 · Mild symptoms at rest; some daily activity limitation clearly noted. Overall functioning close to 90% of expected except for activities requiring exertion. Able to work full-time with difficulty.",
    "60 · Mild to moderate symptoms at rest; daily activity limitation clearly noted. Overall functioning 70%-90%. Unable to work full-time in jobs requiring physical labor, but able to work full-time in light activity if hours flexible.",
    "50 · Moderate symptoms at rest. Moderate to severe symptoms with exercise or activity; overall activity level reduced to 70% of expected. Unable to perform strenuous duties, but able to perform light duty or desk work 4-5 hours a day, but requires rest periods.",
    "40 · Moderate symptoms at rest. Moderate to severe symptoms with exercise or activity; overall activity level reduced to 50%-70% of expected. Not confined to house. Unable to perform strenuous duties; able to perform light duty or desk work 3-4 hours a day, but requires rest periods.",
    "30 · Moderate to severe symptoms at rest. Severe symptoms with any exercise; overall activity level reduced to 50% of expected. Usually confined to house. Unable to perform any strenuous tasks. Able to perform desk work 2-3 hours a day, but requires rest periods.",
    "20 · Moderate to severe symptoms at rest. Unable to perform strenuous activity; overall activity 30%-50% of expected. Unable to leave house except rarely; confined to bed most of day; unable to concentrate for more than 1 hour a day.",
    "10 · Severe symptoms at rest; bedridden the majority of the time. No travel outside of the house. Marked cognitive symptoms preventing concentration.",
    "0 · Severe symptoms on a continuous basis; bedridden constantly; unable to care for self."]}];

  /* MFI-20, Mental fatigue subscale (items 7, 11, 13, 19): wording confirmed by the Instruments review; scoring: 7 and 11 as ticked, 13 and 19 reversed (6 − answer) */
  const M_A = ["Yes, that is true","2","3","4","No, that is not true"];
  const mfi = ["When I am doing something, I can keep my thoughts on it.","I can concentrate well.","It takes a lot of effort to concentrate on things.","My thoughts easily wander."]
    .map(q=>({s:"By means of the following statements we would like to get an idea of how you have been feeling lately.", q, a:M_A}));

  /* EQ-5D-5L: UK English form, asks about TODAY */
  const E_S = "Under each heading, please tick the ONE box that best describes your health TODAY.";
  const eq5d = [
    {s:E_S, q:"Mobility", a:["I have no problems in walking about","I have slight problems in walking about","I have moderate problems in walking about","I have severe problems in walking about","I am unable to walk about"]},
    {s:E_S, q:"Self-care", a:["I have no problems washing or dressing myself","I have slight problems washing or dressing myself","I have moderate problems washing or dressing myself","I have severe problems washing or dressing myself","I am unable to wash or dress myself"]},
    {s:E_S, q:"Usual activities (e.g. work, study, housework, family or leisure activities)", a:["I have no problems doing my usual activities","I have slight problems doing my usual activities","I have moderate problems doing my usual activities","I have severe problems doing my usual activities","I am unable to do my usual activities"]},
    {s:E_S, q:"Pain / Discomfort", a:["I have no pain or discomfort","I have slight pain or discomfort","I have moderate pain or discomfort","I have severe pain or discomfort","I have extreme pain or discomfort"]},
    {s:E_S, q:"Anxiety / Depression", a:["I am not anxious or depressed","I am slightly anxious or depressed","I am moderately anxious or depressed","I am severely anxious or depressed","I am extremely anxious or depressed"]},
    {q:"We would like to know how good or bad your health is TODAY.", vas:true, n:"This scale is numbered from 0 to 100. 100 means the best health you can imagine. 0 means the worst health you can imagine. Please tap the scale to show how your health is TODAY."},   // the vertical scale of the form (p. 3), no start value (Instruments review + Alex, 25 Nov 2026)
  ];

  /* PCFS v2: patient questionnaire (Table 2), average of the past week */
  const pcfs = [{s:"How much are you currently affected in your everyday life by COVID-19? Please indicate which one of the following statements applies to you most.", q:"How much are you currently affected in your everyday life by COVID-19?", sOnly:true, a:[
    "I have no limitations in my everyday life and no symptoms, pain, depression or anxiety.",
    "I have negligible limitations in my everyday life as I can perform all usual duties/activities, although I still have persistent symptoms, pain, depression or anxiety.",
    "I suffer from limitations in my everyday life as I occasionally need to avoid or reduce usual duties/activities or need to spread these over time due to symptoms, pain, depression or anxiety. I am, however, able to perform all activities without any assistance.",
    "I suffer from limitations in my everyday life as I am not able to perform all usual duties/activities due to symptoms, pain, depression or anxiety. I am, however, able to take care of myself without any assistance.",
    "I suffer from severe limitations in my everyday life: I am not able to take care of myself and therefore I am dependent on nursing care and/or assistance from another person due to symptoms, pain, depression or anxiety."]}];

  /* the plan's rows and the results. due: "now" | "week" | "later"; next: date after answering today (Wed 25 Nov 2026) */
  const W1 = "Next one in a week, Wed 2 Dec.", W4 = "Next one in 4 weeks, Wed 23 Dec.";
  const QP = [
    {k:"rand", area:"Overall health", name:"RAND-36", every:"every 4 weeks", due:"now", date:"Today", items:rand,
      res:{rows:[["Physical functioning","35"],["Role limitations due to physical health","25"],["Role limitations due to emotional problems","67"],["Energy/fatigue","20"],["Emotional well-being","64"],["Social functioning","38"],["Pain","55"],["General health","30"]],
        line:"Your health on RAND's 8 scales", means:"0 to 100 each; higher means better health. One questionnaire, eight values.", next:W4, cr:"RAND 36-Item Health Survey 1.0, RAND Corporation."}},
    {k:"fss", area:"Fatigue", name:"FSS-9", every:"every week", due:"now", date:"Today", items:fss,
      res:{line:"Fatigue severity: 5.8 of 7", means:"The mean of the 9 answers. Higher means fatigue gets in the way more. 4 or more is a common guide value for marked fatigue (from the literature, not from the form).", next:W1, cr:"FSS © Krupp et al. 1989."}},
    {k:"bell", dx:"me", area:"Activity level", name:"Bell scale", every:"every 4 weeks", due:"now", date:"Today", items:bell,
      res:{line:"Bell scale: 30 of 100", means:"100 is no symptoms and full activity, 0 is bedridden all the time.", next:W4, cr:"CFIDS Disability Scale by David S. Bell."}},
    {k:"eq5d", dx:"lc", area:"Health today", name:"EQ-5D-5L", every:"every 4 weeks", due:"now", date:"Today", items:eq5d,
      res:{line:"Today: 3 · 2 · 4 · 3 · 2, health 45 of 100", means:"One digit per area (1 = no problems, 5 = extreme problems / unable to). The 0–100 value is your own rating of today.", next:W4, cr:"© EuroQol Research Foundation. EQ-5D™ is a trade mark of the EuroQol Research Foundation."}},
    {k:"cfq", area:"Fatigue", name:"CFQ-11", every:"every 4 weeks", due:"week", date:"Fri 27 Nov", items:cfq,
      res:{line:"Fatigue: 24 of 33", rows:[["Bimodal score (0–11, 4+ = fatigue)","9"],["Physical fatigue (questions 1–7, 0–21)","16"],["Mental fatigue (questions 8–11, 0–12)","8"]], means:"Total 0–33; higher means more fatigue. Compared with the last month, or with when you were last well if you have been tired for a long while.", next:W4, cr:"Chalder Fatigue Scale © Chalder et al. 1993."}},
    {k:"mmrc", area:"Breathing", name:"mMRC", every:"every 4 weeks", due:"week", date:"Sat 28 Nov", items:mmrc,
      res:{line:"Breathlessness: grade 2 of 4", means:"0 is breathless only with strenuous exercise, 4 is too breathless to leave the house.", next:W4, cr:"mMRC dyspnoea scale, adapted from the Medical Research Council (MRC) questionnaire."}},
    {k:"pcfs", dx:"lc", area:"Daily life", name:"PCFS", every:"every week", due:"week", date:"Sun 29 Nov", items:pcfs,
      res:{line:"Functional status: grade 3 of 4", means:"Grade 3 means moderate functional limitations. 0 is none, 4 is severe.", next:W1, cr:"PCFS scale: Klok et al., CC BY 4.0."}},
    {k:"psqi", area:"Sleep", name:"PSQI", every:"every 4 weeks", due:"later", date:"Wed 9 Dec", items:psqi,
      res:{line:"Sleep quality: 12 of 21", means:"Higher means worse sleep; above 5 counts as poor sleep.", next:W4, cr:"PSQI © 1989 University of Pittsburgh. All rights reserved."}},
    {k:"mfi", dx:"me", area:"Thinking and concentration", name:"MFI-20 · Mental fatigue", every:"every 4 weeks", due:"later", date:"Wed 16 Dec", items:mfi,
      res:{line:"Mental fatigue: 15 of 20", means:"4 to 20 (questions 13 and 19 count reversed); higher means more mental fatigue.", next:W4, cr:"MFI-20 © Smets, Garssen, Bonke."}},
    {k:"dsq", area:"Crash after exertion (PEM)", name:"DSQ-PEM", every:"every 6 months", due:"later", date:"Wed 12 May 2027", items:dsq,
      count:"5 symptoms × how often and how much", res:{line:"PEM: yes · total 70 of 100", means:"PEM counts as present when at least one of the 5 symptoms comes at least about half the time (2) and bothers you at least moderately (2). The total shows how often these symptoms came and how much they bothered you over the past 6 months; higher means more.", next:"Next one in 6 months.", cr:"DePaul Symptom Questionnaire, PEM items (Cotler et al. 2018)."}},
  ];
  window.QPLAN = QP;   // read by screens/questionnaires/plan.js

  QP.forEach(d=>{
    const n = d.items.length, done = `checkins/qp-${d.k}-done`;
    d.items.forEach((it,i)=>{
      const next = i < n-1 ? `checkins/qp-${d.k}-${i+2}` : done;
      const w = [{t:"shead", left:i?"‹":"", l:`${d.name} · ${i+1} of ${n}`, n:d.area, right:"×", goLeft:"back", goRight:"close"}];
      if(it.s && !it.sOnly) w.push({t:"note", l:it.s});
      w.push({t:"big", l:it.q});
      if(it.sOnly) w.push({t:"note", l:"Please indicate which one of the following statements applies to you most. Think of your average situation over the past week. Please tick only one box at a time; if two grades seem to fit, choose the one with the most limitations."});
      if(it.chk) w.push(CHECK(it.chk));
      if(it.vas){ w.push({t:"note", l:it.n}); w.push({t:"vas"}); w.push({t:"btn", l:"Next", go:next}); w.push({t:"note", l:`<small class="qcr">© 2009 EuroQol Research Foundation. EQ-5D™ is a trade mark of the EuroQol Research Foundation.</small>`}); }
      else if(it.wheel){ w.push({t:"note", l:it.n}); w.push({t:"wheel", ...it.wheel}); w.push({t:"btn", l:"Next", go:next}); }
      else {
        if(it.field){ w.push({t:"field", v:"", tall:false}); w.push({t:"btn", l:"No other reason", light:true, go:next}); w.push({t:"note", l:"Only if you described a reason: " + it.n}); }
        w.push({t:"list", rows:it.a.map(a=>[a,""]), go:next});
      }
      SCREENS.push({ id:`checkins/qp-${d.k}-${i+1}`, area:"Check-ins", status:"idea", title:`Questionnaires · ${d.name} · ${i+1} of ${n}`,
        sheet:true, why:`${d.name}, question ${i+1} of ${n}, original order and answer scale. A tap on an answer moves on.`, w });
    });
    const r = d.res;
    SCREENS.push({ id:done, area:"Check-ins", status:"idea", title:`Questionnaires · ${d.name} · result`, sheet:true,
      why:"The score in one line, what it means, and when the next one is due. Done closes back to the plan. Values are samples.",
      w:[
        {t:"shead", left:"", l:"Saved", n:d.name, right:"×", goRight:"close"},
        {t:"big", l:r.line},
        ...(r.rows ? [{t:"list", rows:r.rows.map(o=>[o[0], o[1]])}] : []),
        {t:"note", l:r.means},
        {t:"note", l:r.next},
        ...(r.cr ? [{t:"note", l:`<small class="qcr">${r.cr}</small>`}] : []),
        {t:"btn", l:"Done", go:"close"},
      ]});
  });
})();
