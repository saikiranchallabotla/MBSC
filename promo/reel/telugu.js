// Telugu words for the reel: open index.html?te to use them
const TE=location.search==='?te'?{
'BUILDING A HOUSE?':'ఇల్లు కడుతున్నారా?','MASON?':'మేస్త్రీ?','PLUMBER?':'ప్లంబర్?','PAINTER?':'పెయింటర్?','WELDER?':'వెల్డర్?','JCB?':'జేసీబీ?','WIRING?':'వైరింగ్?','SO MANY CALLS!':'ఎన్ని ఫోన్లో!',
'ONE TEAM.':'ఒకే టీమ్!','WHOLE HOUSE!':'ఇల్లు మొత్తం రెడీ!',
'STEP 1':'స్టెప్ 1','STEP 2':'స్టెప్ 2','STEP 3':'స్టెప్ 3','STEP 4':'స్టెప్ 4','STEP 5':'స్టెప్ 5',
'PLAN':'ప్లాన్','GROUND':'పునాది','BUILD':'నిర్మాణం','WIRES + PIPES':'వైర్లు, పైపులు','INTERIORS':'ఇంటీరియర్స్','DIG':'తవ్వకం','WIRE':'వైరింగ్',
'DRAW FIRST!':'ముందు ప్లాన్!','A change on paper costs':'కాగితం మీద మార్పుకు','much less than on site':'ఖర్చు చాలా తక్కువ',
'BEDROOM':'బెడ్‌రూమ్','HALL':'హాల్','KITCHEN':'కిచెన్','BATH':'బాత్‌రూమ్',
'STRONG BASE!':'గట్టి పునాది!','Test the soil before':'పునాది వేసే ముందే','you lay the foundation':'మట్టి పరీక్ష చేయించండి',
'FLOOR BY FLOOR!':'అంతస్తు మీద అంతస్తు!','LOOKING GOOD!':'ఇల్లు అదిరింది!','Water new concrete daily':'కొత్త కాంక్రీట్‌ను రోజూ తడపండి','so it grows strong':'అప్పుడే గట్టిగా ఉంటుంది',
'HIDE THEM INSIDE!':'అన్నీ గోడ లోపలే!','Finish wiring and pipes':'ప్లాస్టరింగ్‌కు ముందే వైరింగ్,','before the plaster':'పైపుల పని పూర్తి చేయండి',
'READY TO LIVE!':'ఇల్లు సిద్ధం!','WELCOME HOME!':'సొంతింటికి స్వాగతం!',
'One contractor for your whole house':'మీ ఇల్లంతటికీ ఒకే కాంట్రాక్టర్','Banjara Hills, Hyderabad':'బంజారా హిల్స్, హైదరాబాద్'}:{};
const tr=s=>TE[s]||s,isTe=s=>/[\u0c00-\u0c7f]/.test(s);
