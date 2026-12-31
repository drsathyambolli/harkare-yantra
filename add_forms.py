#!/usr/bin/env python3
"""Writes data/derivations.json and data/sutras.json: the nine hand-made forms of the paper, unchanged, the student forms below, and the forms of the poem in thesis_forms.py."""
import json,re,pathlib
R=pathlib.Path(__file__).parent
base=json.loads((R/'data/nine.json').read_text()); S=json.loads((R/'data/sutras51.json').read_text())
new={
"1.1.5":("क्ङिति च","n","No guṇa or vṛddhi of an ik vowel is caused by an affix marked with k, ṅ or g."),
"1.1.40":("क्त्वातोसुन्कसुनः","s","Forms ending in ktvā, tosun and kasun are avyaya."),
"1.1.41":("अव्ययीभावश्च","s","An avyayībhāva compound is also an avyaya."),
"1.1.42":("शि सर्वनामस्थानम्","s","The neuter plural ending śi is called sarvanāmasthāna."),
"1.1.51":("उरण् रपरः","a","An a, i or u that replaces ṛ is at once followed by r."),
"1.1.73":("वृद्धिर्यस्याचामादिस्तद् वृद्धम्","s","A word whose first vowel is ā, ai or au is called vṛddha."),
"1.2.42":("तत्पुरुषः समानाधिकरणः कर्मधारयः","s","A tatpuruṣa whose parts refer to the same thing is a karmadhāraya."),
"1.2.43":("प्रथमानिर्दिष्टं समास उपसर्जनम्","s","What a compound rule names in the first case is called upasarjana."),
"1.3.12":("अनुदात्तङित आत्मनेपदम्","v","After a root marked with an anudātta vowel or ṅ, ātmanepada endings are used."),
"1.4.7":("शेषो घ्यसखि","s","A stem in short i or u, not feminine nadī and not sakhi, is called ghi."),
"1.4.24":("ध्रुवमपायेऽपादानम्","s","The fixed point from which something moves away is the apādāna."),
"1.4.32":("कर्मणा यमभिप्रैति स सम्प्रदानम्","s","The one whom the agent has in view with the object is the sampradāna."),
"1.4.42":("साधकतमं करणम्","s","The most effective means is the karaṇa."),
"1.4.45":("आधारोऽधिकरणम्","s","The place or support of the action is the adhikaraṇa."),
"1.4.49":("कर्तुरीप्सिततमं कर्म","s","What the agent most wants to reach by the action is the karman."),
"1.4.109":("परः संनिकर्षः संहिता","s","The closest contact of sounds is called saṃhitā."),
"2.1.5":("अव्ययीभावः","a","Heading: the compounds that follow are called avyayībhāva."),
"2.1.6":("अव्ययं विभक्तिसमीपसमृद्धिव्यृद्ध्यर्थाभावात्ययासंप्रतिशब्दप्रादुर्भावपश्चाद्यथानुपूर्व्ययौगपद्यसादृश्यसंपत्तिसाकल्यान्तवचनेषु","v","An avyaya in senses such as ‘near’ is compounded with a case form."),
"2.1.22":("तत्पुरुषः","a","Heading: the compounds that follow are called tatpuruṣa."),
"2.1.57":("विशेषणं विशेष्येण बहुलम्","v","A qualifier is compounded with what it qualifies."),
"2.2.6":("नञ्","v","The negative nañ is compounded with a case form."),
"2.2.8":("षष्ठी","v","A sixth-case form is compounded with a case form."),
"2.2.19":("उपपदमतिङ्","v","An upapada is always compounded with the kṛt form it goes with."),
"2.2.23":("शेषो बहुव्रीहिः","a","Heading: the compounds that follow are called bahuvrīhi."),
"2.2.24":("अनेकमन्यपदार्थे","v","Two or more words are compounded to describe something else."),
"2.2.29":("चार्थे द्वन्द्वः","v","Words joined in the sense of ‘and’ form a dvandva."),
"2.2.30":("उपसर्जनं पूर्वम्","v","The upasarjana stands first."),
"2.2.35":("सप्तमीविशेषणे बहुव्रीहौ","v","In a bahuvrīhi, a seventh-case word or a qualifier stands first."),
"2.3.13":("चतुर्थी सम्प्रदाने","v","The fourth case is used for the sampradāna."),
"2.3.28":("अपादाने पञ्चमी","v","The fifth case is used for the apādāna."),
"2.3.36":("सप्तम्यधिकरणे च","v","The seventh case is used for the adhikaraṇa."),
"2.3.50":("षष्ठी शेषे","v","The sixth case is used for the remaining relations, such as owner and owned."),
"2.3.65":("कर्तृकर्मणोः कृति","v","With a kṛt form, the agent and the object take the sixth case."),
"2.4.26":("परवल्लिङ्गं द्वन्द्वतत्पुरुषयोः","v","A dvandva or tatpuruṣa takes the gender of its last word."),
"2.4.82":("अव्ययादाप्सुपः","v","After an avyaya, āp and the case endings are dropped."),
"2.4.83":("नाव्ययीभावादतोऽम्त्वपञ्चम्याः","n","After an avyayībhāva in a, the ending is not dropped but becomes am, except in the fifth case."),
"3.1.33":("स्यतासी लृलुटोः","v","sya is added before lṛṭ and lṛṅ, and tāsi before luṭ."),
"3.1.96":("तव्यत्तव्यानीयरः","v","tavyat, tavya and anīyar are added to a root."),
"3.1.133":("ण्वुल्तृचौ","v","ṇvul and tṛc are added to a root for the agent."),
"3.2.1":("कर्मण्यण्","v","aṇ is added to a root when its object stands beside it."),
"3.2.102":("निष्ठा","v","kta and ktavatu are added for past action."),
"3.2.111":("अनद्यतने लङ्","v","laṅ is used for the past before today."),
"3.3.10":("तुमुन्ण्वुलौ क्रियायां क्रियार्थायाम्","v","tumun and ṇvul are added when one action is done for the sake of another."),
"3.3.13":("लृट् शेषे च","v","lṛṭ is used for the future."),
"3.3.18":("भावे","v","ghañ is added to express the action itself."),
"3.3.115":("ल्युट् च","v","lyuṭ is added to express the action, in the neuter."),
"3.3.161":("विधिनिमन्त्रणामन्त्रणाधीष्टसंप्रश्नप्रार्थनेषु लिङ्","v","liṅ is used for command, invitation, request and the like."),
"3.3.162":("लोट् च","v","loṭ is used in the same senses as liṅ."),
"3.4.21":("समानकर्तृकयोः पूर्वकाले","v","ktvā is added for the earlier of two actions with the same agent."),
"3.4.79":("टित आत्मनेपदानां टेरे","v","For a lakāra marked with ṭ, the last vowel part of an ātmanepada ending becomes e."),
"3.4.86":("एरुः","v","The i of a loṭ ending becomes u."),
"3.4.100":("इतश्च","v","The final i of a parasmaipada ending is dropped in a lakāra marked with ṅ."),
"3.4.103":("यासुट् परस्मैपदेषूदात्तो ङिच्च","v","Parasmaipada endings of liṅ take the augment yāsuṭ."),
"3.4.114":("आर्धधातुकं शेषः","s","The remaining affixes added to a root are ārdhadhātuka."),
"4.1.4":("अजाद्यतष्टाप्","v","ṭāp is added for the feminine after aja and the rest, and after a stem in a."),
"4.1.41":("षिद्गौरादिभ्यश्च","v","ṅīṣ is added for the feminine after stems marked with ṣ, and after gaura and the rest."),
"4.1.92":("तस्यापत्यम्","v","An affix (here aṇ) is added after a sixth-case form in the sense ‘his offspring’."),
"4.1.95":("अत इञ्","v","iñ is added in the sense of offspring after a stem in a."),
"4.2.114":("वृद्धाच्छः","v","cha is added after a vṛddha word."),
"5.1.44":("लोकसर्वलोकाट्ठञ्","v","ṭhañ is added after loka and sarvaloka in the sense ‘known there’."),
"5.1.119":("तस्य भावस्त्वतलौ","v","tva and tal are added in the sense ‘the state of being that’."),
"5.2.94":("तदस्यास्त्यस्मिन्निति मतुप्","v","matup is added in the sense ‘he has it’ or ‘it is in him’."),
"5.3.57":("द्विवचनविभज्योपपदे तरबीयसुनौ","v","tarap and īyasun are added when two are compared."),
"6.1.66":("लोपो व्योर्वलि","v","v and y are dropped before any consonant except y."),
"6.1.68":("हल्ङ्याब्भ्यो दीर्घात् सुतिस्यपृक्तं हल्","v","After a consonant, and after long ṅī and āp, the single consonant left of su, ti, si is dropped."),
"6.1.72":("संहितायाम्","a","Heading: what follows applies in close contact."),
"6.1.77":("इको यणचि","v","i, u, ṛ, ḷ become y, v, r, l before a vowel."),
"6.1.97":("अतो गुणे","v","A non-final a and a following a, e or o are together replaced by the second."),
"6.1.101":("अकः सवर्णे दीर्घः","v","A simple vowel and a following similar vowel are together replaced by the long vowel."),
"6.1.105":("दीर्घाज्जसि च","n","After a long vowel, 6.1.102 does not apply before jas or an ic vowel."),
"6.1.109":("एङः पदान्तादति","v","After a final e or o of a pada, a following short a merges into it."),
"6.1.113":("अतो रोरप्लुतादप्लुते","v","The r of ru between two short a’s becomes u."),
"6.1.114":("हशि च","v","The r of ru after short a also becomes u before a voiced consonant."),
"6.3.73":("नलोपो नञः","v","The n of nañ is dropped before the last member."),
"6.3.74":("तस्मान्नुडचि","v","After that a, a word beginning with a vowel takes the augment nuṭ."),
"6.4.8":("सर्वनामस्थाने चासम्बुद्धौ","v","The vowel before the final n of a stem is lengthened before a sarvanāmasthāna, except in the vocative singular."),
"6.4.11":("अप्तृन्तृच्स्वसृनप्तृनेष्टृत्वष्टृक्षत्तृहोतृपोतृप्रशास्तॄणाम्","v","The penultimate vowel of ap, of words in tṛn and tṛc, and of svasṛ and the rest is lengthened before a sarvanāmasthāna."),
"6.4.14":("अत्वसन्तस्य चाधातोः","v","The penultimate vowel of a stem in atu or as is lengthened before su."),
"6.4.37":("अनुदात्तोपदेशवनतितनोत्यादीनामनुनासिकलोपो झलि क्ङिति","v","The final nasal of gam and similar roots is dropped before a stop or sibilant of an affix marked with k or ṅ."),
"6.4.71":("लुङ्लङ्लृङ्क्ष्वडुदात्तः","v","A root takes the augment aṭ in luṅ, laṅ and lṛṅ."),
"6.4.146":("ओर्गुणः","v","The final u of a bha stem takes guṇa before a taddhita."),
"7.1.1":("युवोरनाकौ","v","yu and vu of an affix become ana and aka."),
"7.1.3":("झोऽन्तः","v","The jh of an ending becomes ant."),
"7.1.13":("ङेर्यः","v","After a stem in a, ṅe becomes ya."),
"7.1.18":("औङ आपः","v","After a feminine in āp, au becomes śī."),
"7.1.19":("नपुंसकाच्च","v","After a neuter stem also, au becomes śī."),
"7.1.20":("जश्शसोः शिः","v","After a neuter stem, jas and śas become śi."),
"7.1.23":("स्वमोर्नपुंसकात्","v","After a neuter stem, su and am are dropped."),
"7.1.24":("अतोऽम्","v","After a neuter stem in a, su and am become am."),
"7.1.70":("उगिदचां सर्वनामस्थानेऽधातोः","v","Stems marked with u, ṛ or ḷ take the augment num before a sarvanāmasthāna."),
"7.1.72":("नपुंसकस्य झलचः","v","A neuter stem in a vowel or a jhal consonant takes the augment num before a sarvanāmasthāna."),
"7.1.73":("इकोऽचि विभक्तौ","v","A neuter stem in i, u or ṛ takes the augment num before an ending beginning with a vowel."),
"7.1.94":("ऋदुशनस्पुरुदंसोऽनेहसां च","v","The final of a stem in ṛ, and of uśanas and the rest, becomes an before su."),
"7.2.10":("एकाच उपदेशेऽनुदात्तात्","n","iṭ is not added after a root taught with one vowel and anudātta."),
"7.2.35":("आर्धधातुकस्येड् वलादेः","v","An ārdhadhātuka affix beginning with any consonant except y takes the augment iṭ."),
"7.2.80":("अतो येयः","v","After a stem in a, yās becomes iy."),
"7.2.115":("अचो ञ्णिति","v","The final vowel of a stem takes vṛddhi before an affix marked with ñ or ṇ."),
"7.2.116":("अत उपधायाः","v","A penultimate a takes vṛddhi before an affix marked with ñ or ṇ."),
"7.3.50":("ठस्येकः","v","The ṭh of an affix becomes ika."),
"7.3.52":("चजोः कु घिण्ण्यतोः","v","c and j become k and g before an affix marked with gh, and before ṇyat."),
"7.3.102":("सुपि च","v","The final a of a stem is lengthened before a case ending beginning with a yañ sound."),
"7.3.109":("जसि च","v","A final short vowel takes guṇa before jas."),
"7.3.113":("याडापः","v","After a feminine in āp, an ending marked with ṅ takes the augment yāṭ."),
"7.3.120":("आङो नाऽस्त्रियाम्","v","After a ghi stem, except in the feminine, ṭā becomes nā."),
"8.2.7":("नलोपः प्रातिपदिकान्तस्य","v","The final n of a prātipadika that is a pada is dropped."),
"8.2.9":("मादुपधायाश्च मतोर्वोऽयवादिभ्यः","v","The m of matup becomes v after a stem ending in, or with penultimate, m or a, except yava and the rest."),
"8.2.23":("संयोगान्तस्य लोपः","v","A pada ending in a cluster loses its last consonant."),
"8.2.39":("झलां जशोऽन्ते","v","At the end of a pada, a stop becomes the voiced unaspirated stop of its class."),
"8.3.24":("नश्चापदान्तस्य झलि","v","n and m inside a word become anusvāra before a jhal consonant."),
"8.3.34":("विसर्जनीयस्य सः","v","Visarga becomes s before a khar consonant."),
"8.3.59":("आदेशप्रत्यययोः","v","After iṇ or k-class, the s of a substitute or an affix becomes ṣ."),
"8.4.40":("स्तोः श्चुना श्चुः","v","s and t-class become ś and c-class next to ś or c-class."),
"8.4.41":("ष्टुना ष्टुः","v","s and t-class become ṣ and ṭ-class next to ṣ or ṭ-class."),
"8.4.45":("यरोऽनुनासिकेऽनुनासिको वा","v","At the end of a pada, a consonant optionally becomes its nasal before a nasal."),
"8.4.55":("खरि च","v","A stop becomes unvoiced before an unvoiced consonant."),
"8.4.58":("अनुस्वारस्य ययि परसवर्णः","v","Anusvāra becomes the nasal of the class of the next consonant."),
}
assert not set(new)&set(S),set(new)&set(S)
S.update({k:list(v) for k,v in new.items()})
D=[]
def F(sec,id,form,src,mean,*steps):
    out=[]
    for st in steps:
        for x in (st if isinstance(st,list) else [st]):
            d={"s":x[0],"w":x[1],"g":x[2]}
            if len(x)>3: d.update(x[3])
            out.append(d)
    D.append({"id":id,"form":form,"sec":sec,"group":"Student","source":src,"meaning":mean,"steps":out})
p=lambda x:x+'{prakrti}'; a=lambda x:x+'{pratyaya}'; ad=lambda x:x+'{adesa}'; ag=lambda x:x+'{agama}'; pd=lambda x:x+'{pada}'; r=lambda x:x+'{rupa}'
J=' + '.join
halant=("1.3.3"); 
def su(st): return [("4.1.2",J([p(st),a('स्')+'[उ]']),"su, first case singular. Its u is a marker (1.3.2)."),("8.2.66",J([p(st),ad('र्')+'[उ]']),"The final s of the pada becomes ru; its u is a marker."),("8.3.15",r(st+'ः'),"In a pause, r becomes visarga.")]
def am(st): return [("4.1.2",J([p(st),a('स्')+'[उ]']),"su, first case singular. Its u is a marker (1.3.2)."),("7.1.24",J([p(st),ad('अम्')]),"The stem is neuter and ends in a, so su becomes am."),("6.1.107",r(st+'म्'),"The earlier vowel alone replaces both.")]
def noi(w,root): return [("7.2.35",w,"The affix begins with t, so the augment iṭ is due.",{"blockedBy":"7.2.10"}),("7.2.10",w,f"Not after {root}: it is taught with one vowel and anudātta. 7.2.35 is blocked.",{"blocks":"7.2.35"})]
def guna_r(rest): return [("7.3.84",J([p('क'),rest]),"The final ṛ of the root takes guṇa, which is a."),("1.1.51",J([p('कर्'),rest]),"The a that replaces ṛ is at once followed by r.")]
prat=lambda st:("1.2.45",p(st),f"The bare stem is a prātipadika.")
krt=lambda st:("1.2.46",p(st),"Ending in a kṛt affix, the whole is a prātipadika.")
def tad(w1,w2): return [("1.2.46",w1,"The whole, ending in a taddhita, is a prātipadika."),("2.4.71",w2,"The case ending inside the new stem is dropped.")]
def sam(w1,w2): return [("1.2.46",w1,"The whole compound is a prātipadika."),("2.4.71",w2,"The case endings inside the compound are dropped.")]
def two(w1,w2,g1,g2="The marker is elided."): return [("1.3.3",w1,g1),("1.3.9",w2,g2)]
root=lambda x,en:("1.3.1",p(x),f"{x} ‘{en}’ is a root.")

# ---- masculine
F('pum','harih','हरिः','hari, 1st case singular','Hari (subject)',prat('हरि'),su('हरि'))
F('pum','harayah','हरयः','hari, 1st case plural','many Haris',prat('हरि'),("4.1.2",J([p('हरि'),a('जस्')]),"The first-case plural ending is jas."),("1.3.7",p('हरि')+' + '+'[ज्]'+a('अस्'),"The initial j is an it-marker."),("1.3.4",p('हरि')+' + '+'[ज्]'+a('अस्'),"The final s of a vibhakti is not a marker, so 1.3.3 does not apply and s stays."),("1.3.9",J([p('हरि'),a('अस्')]),"The marker j is elided."),("7.3.109",J([p('हरे'),a('अस्')]),"Before jas the final i takes guṇa."),("6.1.78",J([p('हरय्'),a('अस्')]),"e becomes ay before a vowel."),("1.4.14",pd('हरयस्'),"Ending in a sup, the form is a pada."),("8.2.66",J([pd('हरय'),ad('र्')+'[उ]']),"The final s of the pada becomes ru; its u is a marker."),("8.3.15",r('हरयः'),"In a pause, r becomes visarga."))
F('pum','harina','हरिणा','hari, 3rd case singular','by Hari',prat('हरि'),("4.1.2",J([p('हरि'),a('टा')]),"The third-case singular ending is ṭā."),("1.4.7",J([p('हरि'),a('टा')]),"hari ends in short i, so it is called ghi."),("7.3.120",J([p('हरि'),ad('ना')]),"After a ghi stem that is not feminine, ṭā becomes nā."),("1.4.14",pd('हरिना'),"Ending in a sup, the form is a pada."),("8.4.2",r('हरिणा'),"n becomes ṇ after r, although i stands between."))
# ---- feminine
F('stri','rama_f','रमा','ramā, 1st case singular','Ramā, a feminine in ā',prat('रम'),("4.1.4",J([p('रम'),a('टाप्')]),"The stem ends in a, so ṭāp makes the feminine."),("1.3.7",p('रम')+' + [ट्]'+a('आप्'),"The initial ṭ is an it-marker."),*two(p('रम')+' + [ट्]'+a('आ')+'[प्]',J([p('रम'),a('आ')]),"The final p is an it-marker.","The markers are elided; ā remains."),("6.1.101",p('रमा'),"a and ā are together replaced by long ā."),("4.1.2",J([p('रमा'),a('स्')+'[उ]']),"su, first case singular. Its u is a marker (1.3.2)."),("6.1.68",r('रमा'),"After a feminine in long āp, the s of su is dropped."))
F('stri','rame','रमे','ramā, 1st case dual','two Ramās',("4.1.1",p('रमा'),"ramā ends in the feminine affix āp, so the case endings come after it."),("4.1.2",J([p('रमा'),a('औ')]),"The first-case dual ending is au."),("7.1.18",J([p('रमा'),ad('ई')]),"After āp, au becomes śī. Its ś is a marker."),("6.1.87",pd('रमे'),"ā and ī are together replaced by the guṇa vowel e."),("1.4.14",r('रमे'),"Ending in a sup, the form is a pada."))
F('stri','ramayai','रमायै','ramā, 4th case singular','for Ramā',("4.1.1",p('रमा'),"ramā ends in the feminine affix āp, so the case endings come after it."),("4.1.2",J([p('रमा'),a('ङे')]),"The fourth-case singular ending is ṅe."),("1.3.8",p('रमा')+' + [ङ्]'+a('ए'),"The initial ṅ is an it-marker."),("1.3.9",J([p('रमा'),a('ए')]),"The marker is elided, but the ending still counts as ṅit."),("7.3.113",J([p('रमा'),ag('या'),a('ए')]),"After āp, a ṅit ending takes the augment yāṭ. Its ṭ is a marker."),("6.1.88",pd('रमायै'),"ā and e are together replaced by ai."),("1.4.14",r('रमायै'),"Ending in a sup, the form is a pada."))
F('stri','gauri','गौरी','gaurī, 1st case singular','Gaurī, a feminine in ī',prat('गौर'),("4.1.41",J([p('गौर'),a('ङीष्')]),"gaura heads the list named in the sūtra, so ṅīṣ makes the feminine."),("1.3.8",p('गौर')+' + [ङ्]'+a('ईष्'),"The initial ṅ is an it-marker."),*two(p('गौर')+' + [ङ्]'+a('ई')+'[ष्]',J([p('गौर'),a('ई')]),"The final ṣ is an it-marker.","The markers are elided; ī remains."),("6.4.148",J([p('गौर्'),a('ई')]),"The final a of the stem is dropped before ī."),("4.1.2",J([p('गौरी'),a('स्')+'[उ]']),"su, first case singular. Its u is a marker (1.3.2)."),("6.1.68",r('गौरी'),"After a feminine in long ṅī, the s of su is dropped."))
F('stri','gauryah','गौर्यः','gaurī, 1st case plural','many Gaurīs',("4.1.1",p('गौरी'),"gaurī ends in the feminine affix ṅī, so the case endings come after it."),("4.1.2",J([p('गौरी'),a('जस्')]),"The first-case plural ending is jas."),("1.3.7",p('गौरी')+' + [ज्]'+a('अस्'),"The initial j is an it-marker."),("1.3.9",J([p('गौरी'),a('अस्')]),"The marker j is elided."),("6.1.102",J([p('गौरी'),a('अस्')]),"One long ī in place of both is due.",{"blockedBy":"6.1.105"}),("6.1.105",J([p('गौरी'),a('अस्')]),"Not after a long vowel before jas. 6.1.102 is blocked.",{"blocks":"6.1.102"}),("6.1.77",J([p('गौर्य्'),a('अस्')]),"So ī becomes y before the vowel."),("1.4.14",pd('गौर्यस्'),"Ending in a sup, the form is a pada."),("8.2.66",J([pd('गौर्य'),ad('र्')+'[उ]']),"The final s of the pada becomes ru; its u is a marker."),("8.3.15",r('गौर्यः'),"In a pause, r becomes visarga."))
# ---- neuter
F('nap','phalam','फलम्','phala, 1st case singular','a fruit',prat('फल'),am('फल'))
F('nap','phale','फले','phala, 1st case dual','two fruits',prat('फल'),("4.1.2",J([p('फल'),a('औ')]),"The first-case dual ending is au."),("7.1.19",J([p('फल'),ad('ई')]),"After a neuter stem, au becomes śī. Its ś is a marker."),("6.1.87",pd('फले'),"a and ī are together replaced by e. A vārttika keeps 6.4.148 from dropping the a before this ī."),("1.4.14",r('फले'),"Ending in a sup, the form is a pada."))
F('nap','phalani','फलानि','phala, 1st case plural','many fruits',prat('फल'),("4.1.2",J([p('फल'),a('जस्')]),"The first-case plural ending is jas."),("7.1.20",J([p('फल'),ad('शि')]),"After a neuter stem, jas becomes śi."),("1.3.8",p('फल')+' + [श्]'+ad('इ'),"The initial ś is an it-marker."),("1.3.9",J([p('फल'),ad('इ')]),"The marker is elided."),("1.1.42",J([p('फल'),ad('इ')]),"This i, from śi, is called sarvanāmasthāna."),("7.1.72",J([p('फलन्'),ad('इ')]),"The neuter stem takes the augment num after its last vowel; only n remains."),("6.4.8",J([p('फलान्'),ad('इ')]),"The vowel before n is lengthened."),("1.4.14",r('फलानि'),"Ending in a sup, the form is a pada."))
F('nap','vari','वारि','vāri, 1st case singular','water',prat('वारि'),("4.1.2",J([p('वारि'),a('स्')+'[उ]']),"su, first case singular. Its u is a marker (1.3.2)."),("7.1.23",pd('वारि'),"After a neuter stem not ending in a, su is dropped."),("1.4.14",r('वारि'),"The dropped ending still makes the form a pada (1.1.62)."))
F('nap','varini','वारिणी','vāri, 1st case dual','two waters',prat('वारि'),("4.1.2",J([p('वारि'),a('औ')]),"The first-case dual ending is au."),("7.1.19",J([p('वारि'),ad('ई')]),"After a neuter stem, au becomes śī. Its ś is a marker."),("7.1.73",J([p('वारिन्'),ad('ई')]),"The stem in i takes the augment num before a vowel; only n remains."),("1.4.14",pd('वारिनी'),"Ending in a sup, the form is a pada."),("8.4.2",r('वारिणी'),"n becomes ṇ after r, although i stands between."))
# ---- verbs
def sarva(ti): # bhū + ending -> bho + a
    return [("3.4.113",J([p('भू'),a(ti)]),"The ending is a tiṅ, so it is sārvadhātuka."),("3.1.68",J([p('भू'),'शप्{vikarana}',a(ti)]),"śap comes in before it."),("1.3.8",J([p('भू'),'[श्]अप्{vikarana}',a(ti)]),"The initial ś is an it-marker."),("1.3.3",J([p('भू'),'[श्]अ{vikarana}[प्]',a(ti)]),"The final p is an it-marker."),("1.3.9",J([p('भू'),'अ{vikarana}',a(ti)]),"The markers are elided; a remains.")]
def bhav(ti,role=a): return [("7.3.84",J([p('भो'),'अ{vikarana}',role(ti)]),"ū takes guṇa and becomes o."),("6.1.78",J([p('भव्'),'अ{vikarana}',role(ti)]),"o becomes av before a vowel.")]
def lak(s,l,g): return [root('भू','to be'),(s,J([p('भू'),a(l)]),g)]
def tip(): return [("3.4.78",J([p('भू'),a('तिप्')]),"Third person singular: tip replaces the l."),*two(p('भू')+' + '+a('ति')+'[प्]',J([p('भू'),a('ति')]),"The final p is an it-marker.")]
end=lambda f,g="Ending in a tiṅ, the form is a pada.":("1.4.14",r(f),g)
F('tin','bhavanti','भवन्ति','bhū, laṭ, 3rd person plural','they are',lak("3.2.123",'लट्',"Present time: laṭ."),("1.4.21",J([p('भू'),a('लट्')]),"Many are meant: plural."),("3.4.78",J([p('भू'),a('झि')]),"Third person plural: jhi replaces the l."),sarva('झि'),("7.1.3",J([p('भू'),'अ{vikarana}',ad('अन्ति')]),"jh becomes ant."),bhav('अन्ति',ad),("6.1.97",J([p('भव्'),ad('अन्ति')]),"The a of śap and the next a are together replaced by the second a."),end('भवन्ति'))
F('tin','abhavat','अभवत्','bhū, laṅ, 3rd person singular','was (before today)',lak("3.2.111",'लङ्',"Past before today: laṅ."),tip(),sarva('ति'),bhav('ति'),("3.4.100",J([p('भव्'),'अ{vikarana}',a('त्')]),"laṅ is marked with ṅ, so the final i of ti is dropped."),("6.4.71",J([ag('अ'),p('भव्'),'अ{vikarana}',a('त्')]),"The augment aṭ comes before the root. Its ṭ is a marker."),end('अभवत्'))
F('tin','bhavisyati','भविष्यति','bhū, lṛṭ, 3rd person singular','will be',lak("3.3.13",'लृट्',"Future: lṛṭ."),tip(),("3.1.33",J([p('भू'),'स्य{vikarana}',a('ति')]),"In lṛṭ, sya comes in place of śap."),("3.4.114",J([p('भू'),'स्य{vikarana}',a('ति')]),"sya is ārdhadhātuka."),("7.2.35",J([p('भू'),ag('इ'),'स्य{vikarana}',a('ति')]),"It begins with s, so it takes the augment iṭ. Its ṭ is a marker."),("7.3.84",J([p('भो'),ag('इ'),'स्य{vikarana}',a('ति')]),"ū takes guṇa and becomes o."),("6.1.78",J([p('भव्'),ag('इ'),'स्य{vikarana}',a('ति')]),"o becomes av before a vowel."),("1.4.14",pd('भविस्यति'),"Ending in a tiṅ, the form is a pada."),("8.3.59",r('भविष्यति'),"After i, the s of the affix becomes ṣ."))
F('tin','bhavatu','भवतु','bhū, loṭ, 3rd person singular','let it be',lak("3.3.162",'लोट्',"Command or wish: loṭ."),tip(),sarva('ति'),bhav('ति'),("3.4.86",J([p('भव्'),'अ{vikarana}',a('तु')]),"In loṭ the i of ti becomes u."),end('भवतु'))
F('tin','bhavet','भवेत्','bhū, vidhi-liṅ, 3rd person singular','should be',lak("3.3.161",'लिङ्',"Injunction: liṅ."),tip(),sarva('ति'),bhav('ति'),("3.4.100",J([p('भव्'),'अ{vikarana}',a('त्')]),"liṅ is marked with ṅ, so the final i of ti is dropped."),("3.4.103",J([p('भव्'),'अ{vikarana}',ag('यास्'),a('त्')]),"The ending takes the augment yāsuṭ; yās remains."),("7.2.80",J([p('भव्'),'अ{vikarana}',ad('इय्'),a('त्')]),"After a, yās becomes iy."),("6.1.66",J([p('भव्'),'अ{vikarana}',ad('इ'),a('त्')]),"y is dropped before t."),("6.1.87",pd('भवेत्'),"a and i are together replaced by the guṇa vowel e."),end('भवेत्'))
E_=p('एध्')
F('tin','edhate','एधते','edh, laṭ, 3rd person singular','grows (an ātmanepada verb)',root('एध्','to grow'),("3.2.123",J([E_,a('लट्')]),"Present time: laṭ."),("1.3.12",J([E_,a('लट्')]),"edha is taught with an anudātta marker, so it takes ātmanepada endings."),("3.4.78",J([E_,a('त')]),"Third person singular, ātmanepada: ta replaces the l."),("3.4.113",J([E_,a('त')]),"The ending is a tiṅ, so it is sārvadhātuka."),("3.1.68",J([E_,'शप्{vikarana}',a('त')]),"śap comes in before it."),("1.3.8",J([E_,'[श्]अप्{vikarana}',a('त')]),"The initial ś is an it-marker."),("1.3.3",J([E_,'[श्]अ{vikarana}[प्]',a('त')]),"The final p is an it-marker."),("1.3.9",J([E_,'अ{vikarana}',a('त')]),"The markers are elided; a remains."),("3.4.79",J([E_,'अ{vikarana}',a('ते')]),"laṭ is marked with ṭ, so the final a of ta becomes e."),end('एधते'))
# ---- kṛt
kr=root('कृ','to do'); K=lambda x:J([p('कृ'),x])
F('krt','krtah','कृतः','kṛ + kta','done',kr,("3.2.102",K(a('क्त')),"The action is past, so the niṣṭhā affix kta is added."),("1.3.8",p('कृ')+' + [क्]'+a('त'),"The initial k is an it-marker."),("1.3.9",K(a('त')),"The marker is elided, but the affix still counts as kit."),("3.4.114",K(a('त')),"ta is ārdhadhātuka."),noi(K(a('त')),'kṛ'),("7.3.84",K(a('त')),"Guṇa of ṛ is due.",{"blockedBy":"1.1.5"}),("1.1.5",K(a('त')),"The affix is kit, so there is no guṇa. 7.3.84 is blocked.",{"blocks":"7.3.84"}),krt('कृत'),su('कृत'))
F('krt','kartavyam','कर्तव्यम्','kṛ + tavya','to be done',kr,("3.1.96",K(a('तव्य')),"tavya is added: what ought to be done."),("3.4.114",K(a('तव्य')),"tavya is ārdhadhātuka."),noi(K(a('तव्य')),'kṛ'),guna_r(a('तव्य')),krt('कर्तव्य'),am('कर्तव्य'))
F('krt','karakah','कारकः','kṛ + ṇvul','one who does',kr,("3.1.133",K(a('ण्वुल्')),"ṇvul is added for the agent."),("1.3.7",p('कृ')+' + [ण्]'+a('वुल्'),"The initial ṇ is an it-marker."),*two(p('कृ')+' + [ण्]'+a('वु')+'[ल्]',K(a('वु')),"The final l is an it-marker.","The markers are elided, but the affix still counts as ṇit."),("7.1.1",K(ad('अक')),"vu becomes aka."),("7.2.115",J([p('का'),ad('अक')]),"The affix is ṇit, so the final ṛ takes vṛddhi, which is ā."),("1.1.51",J([p('कार्'),ad('अक')]),"The ā that replaces ṛ is at once followed by r."),krt('कारक'),su('कारक'))
F('krt','karta','कर्ता','kṛ + tṛc','doer',kr,("3.1.133",K(a('तृच्')),"tṛc is added for the agent."),*two(K(a('तृ')+'[च्]'),K(a('तृ')),"The final c is an it-marker."),("3.4.114",K(a('तृ')),"tṛ is ārdhadhātuka."),noi(K(a('तृ')),'kṛ'),guna_r(a('तृ')),krt('कर्तृ'),("4.1.2",J([p('कर्तृ'),a('स्')+'[उ]']),"su, first case singular. Its u is a marker (1.3.2)."),("7.1.94",J([p('कर्तन्'),a('स्')]),"Before su the final ṛ becomes an."),("6.4.11",J([p('कर्तान्'),a('स्')]),"The word is in tṛc, so the vowel before n is lengthened."),("6.1.68",pd('कर्तान्'),"After a consonant, the s of su is dropped."),("8.2.7",r('कर्ता'),"The final n is dropped."))
G=lambda x:J([p('गम्'),x])
F('krt','gatva','गत्वा','gam + ktvā','having gone',root('गम्','to go'),("3.4.21",G(a('क्त्वा')),"Going is the earlier of two actions of one agent, so ktvā is added."),("1.3.8",p('गम्')+' + [क्]'+a('त्वा'),"The initial k is an it-marker."),("1.3.9",G(a('त्वा')),"The marker is elided, but the affix still counts as kit."),("3.4.114",G(a('त्वा')),"tvā is ārdhadhātuka."),noi(G(a('त्वा')),'gam'),("6.4.37",J([p('ग'),a('त्वा')]),"The final m of gam is dropped before this kit affix."),krt('गत्वा'),("1.1.40",p('गत्वा'),"Ending in ktvā, the form is an avyaya."),("4.1.2",J([p('गत्वा'),a('स्')+'[उ]']),"A case ending is added."),("2.4.82",r('गत्वा'),"After an avyaya the case ending is dropped."))
F('krt','gantum','गन्तुम्','gam + tumun','in order to go',root('गम्','to go'),("3.3.10",G(a('तुमुन्')),"Another action is done for the sake of going, so tumun is added."),("1.3.3",G(a('तुमु')+'[न्]'),"The final n is an it-marker."),("1.3.2",G(a('तुम्')+'[उ][न्]'),"The nasalised u is an it-marker."),("1.3.9",G(a('तुम्')),"The markers are elided; tum remains."),("3.4.114",G(a('तुम्')),"tum is ārdhadhātuka."),noi(G(a('तुम्')),'gam'),krt('गम्तुम्'),("1.1.39",p('गम्तुम्'),"A kṛt formation ending in m is an avyaya."),("4.1.2",J([p('गम्तुम्'),a('स्')+'[उ]']),"A case ending is added."),("2.4.82",pd('गम्तुम्'),"After an avyaya the case ending is dropped."),("8.3.24",pd('गंतुम्'),"m inside the word becomes anusvāra before t."),("8.4.58",r('गन्तुम्'),"Anusvāra becomes n, the nasal of the class of t."))
P_=lambda x:J([p('पच्'),x])
F('krt','pakah','पाकः','pac + ghañ','cooking',root('पच्','to cook'),("3.3.18",P_(a('घञ्')),"The action itself is meant, so ghañ is added."),("1.3.8",p('पच्')+' + [घ्]'+a('अञ्'),"The initial gh is an it-marker."),*two(p('पच्')+' + [घ्]'+a('अ')+'[ञ्]',P_(a('अ')),"The final ñ is an it-marker.","The markers are elided, but the affix still counts as ghit and ñit."),("7.2.116",J([p('पाच्'),a('अ')]),"The affix is ñit, so the penultimate a takes vṛddhi."),("7.3.52",J([p('पाक्'),a('अ')]),"The affix is ghit, so c becomes k."),krt('पाक'),su('पाक'))
F('krt','gamanam','गमनम्','gam + lyuṭ','going',root('गम्','to go'),("3.3.115",G(a('ल्युट्')),"The action itself is meant, in the neuter, so lyuṭ is added."),("1.3.8",p('गम्')+' + [ल्]'+a('युट्'),"The initial l is an it-marker."),*two(p('गम्')+' + [ल्]'+a('यु')+'[ट्]',G(a('यु')),"The final ṭ is an it-marker."),("7.1.1",G(ad('अन')),"yu becomes ana."),krt('गमन'),am('गमन'))
# ---- taddhita
F('tad','aupagavah','औपगवः','upagu + aṇ','son of Upagu',prat('उपगु'),("4.1.92",J([p('उपगु'),a('ङस्'),a('अण्')]),"In the sense ‘offspring of Upagu’, aṇ is added after the sixth-case form. aṇ comes from 4.1.83."),tad(J([p('उपगु'),a('ङस्'),a('अण्')]),J([p('उपगु'),a('अण्')])),*two(J([p('उपगु'),a('अ')+'[ण्]']),J([p('उपगु'),a('अ')]),"The final ṇ is an it-marker.","The marker is elided, but the affix still counts as ṇit."),("7.2.117",J([p('औपगु'),a('अ')]),"ṇit taddhita: vṛddhi of the first vowel."),("6.4.146",J([p('औपगो'),a('अ')]),"The final u takes guṇa before the taddhita."),("6.1.78",J([p('औपगव्'),a('अ')]),"o becomes av before a vowel."),su('औपगव'))
F('tad','dasarathih','दाशरथिः','daśaratha + iñ','son of Daśaratha, Rāma',prat('दशरथ'),("4.1.95",J([p('दशरथ'),a('ङस्'),a('इञ्')]),"The stem ends in a, so iñ is added in the sense of offspring."),tad(J([p('दशरथ'),a('ङस्'),a('इञ्')]),J([p('दशरथ'),a('इञ्')])),*two(J([p('दशरथ'),a('इ')+'[ञ्]']),J([p('दशरथ'),a('इ')]),"The final ñ is an it-marker.","The marker is elided, but the affix still counts as ñit."),("7.2.117",J([p('दाशरथ'),a('इ')]),"ñit taddhita: vṛddhi of the first vowel."),("6.4.148",J([p('दाशरथ्'),a('इ')]),"The final a of the stem is dropped before the taddhita."),su('दाशरथि'))
F('tad','saliyah','शालीयः','śālā + cha','being in the hall',("1.1.73",p('शाला'),"The first vowel of śālā is ā, so the word is called vṛddha."),("4.2.114",J([p('शाला'),a('ङि'),a('छ')]),"After a vṛddha word cha is added, here in the sense ‘being there’ (4.3.53)."),tad(J([p('शाला'),a('ङि'),a('छ')]),J([p('शाला'),a('छ')])),("7.1.2",J([p('शाला'),ad('ईय')]),"The initial ch of the affix becomes īy."),("6.4.148",J([p('शाल्'),ad('ईय')]),"The final ā of the stem is dropped before the taddhita."),su('शालीय'))
F('tad','laukikah','लौकिकः','loka + ṭhañ','known in the world',prat('लोक'),("5.1.44",J([p('लोक'),a('ङि'),a('ठञ्')]),"In the sense ‘known in the world’, ṭhañ is added."),tad(J([p('लोक'),a('ङि'),a('ठञ्')]),J([p('लोक'),a('ठञ्')])),*two(J([p('लोक'),a('ठ')+'[ञ्]']),J([p('लोक'),a('ठ')]),"The final ñ is an it-marker.","The marker is elided, but the affix still counts as ñit."),("7.3.50",J([p('लोक'),ad('इक')]),"ṭha becomes ika."),("7.2.117",J([p('लौक'),ad('इक')]),"ñit taddhita: vṛddhi of the first vowel."),("6.4.148",J([p('लौक्'),ad('इक')]),"The final a of the stem is dropped before the taddhita."),su('लौकिक'))
F('tad','gotvam','गोत्वम्','go + tva','cowness, the state of being a cow',prat('गो'),("5.1.119",J([p('गो'),a('ङस्'),a('त्व')]),"In the sense ‘the state of being that’, tva is added."),tad(J([p('गो'),a('ङस्'),a('त्व')]),J([p('गो'),a('त्व')])),am('गोत्व'))
F('tad','dhanavan','धनवान्','dhana + matup','one who has wealth',prat('धन'),("5.2.94",J([p('धन'),a('सु'),a('मतुप्')]),"In the sense ‘he has it’, matup is added."),tad(J([p('धन'),a('सु'),a('मतुप्')]),J([p('धन'),a('मतुप्')])),("1.3.3",J([p('धन'),a('मतु')+'[प्]']),"The final p is an it-marker."),("1.3.2",J([p('धन'),a('मत्')+'[उ][प्]']),"The nasalised u is an it-marker."),("1.3.9",J([p('धन'),a('मत्')]),"The markers are elided, but the affix still counts as marked with u."),("8.2.9",J([p('धन'),ad('वत्')]),"The stem ends in a, so m becomes v."),("4.1.2",J([p('धनवत्'),a('स्')+'[उ]']),"su, first case singular. Its u is a marker (1.3.2)."),("6.4.14",J([p('धनवात्'),a('स्')]),"The vowel before the final t is lengthened."),("7.1.70",J([p('धनवान्त्'),a('स्')]),"The stem takes the augment num after its last vowel; only n remains."),("6.1.68",pd('धनवान्त्'),"After a consonant, the s of su is dropped."),("8.2.23",r('धनवान्'),"The last consonant of the final cluster is dropped."))
F('tad','laghutarah','लघुतरः','laghu + tarap','lighter of two',prat('लघु'),("5.3.57",J([p('लघु'),a('सु'),a('तरप्')]),"Two are compared, so tarap is added."),tad(J([p('लघु'),a('सु'),a('तरप्')]),J([p('लघु'),a('तरप्')])),*two(J([p('लघु'),a('तर')+'[प्]']),J([p('लघु'),a('तर')]),"The final p is an it-marker."),su('लघुतर'))
# ---- samāsa
w=J([p('राजन्'),a('ङस्'),p('पुरुष'),a('सु')]); v=J([p('राजन्'),p('पुरुष')])
F('sam','rajapurusah','राजपुरुषः','ṣaṣṭhī-tatpuruṣa: rājñaḥ puruṣaḥ','the king’s man',("2.1.22",w,"The compound made here is a tatpuruṣa."),("2.2.8",w,"The sixth-case form rājñaḥ is compounded with puruṣaḥ."),sam(w,v),("1.2.43",v,"The rule names the sixth-case word in the first case, so rājan is the upasarjana."),("2.2.30",v,"The upasarjana stands first."),("8.2.7",J([p('राज'),p('पुरुष')]),"rājan still counts as a pada, so its final n is dropped."),su('राजपुरुष'))
w=J([p('नील'),a('सु'),p('उत्पल'),a('सु')]); v=J([p('नील'),p('उत्पल')])
F('sam','nilotpalam','नीलोत्पलम्','karmadhāraya: nīlam utpalam','a blue lotus',("2.1.57",w,"The qualifier nīlam is compounded with utpalam."),("1.2.42",w,"Both words refer to the same thing, so this tatpuruṣa is a karmadhāraya."),sam(w,v),("1.2.43",v,"The rule names the qualifier in the first case, so nīla is the upasarjana."),("2.2.30",v,"The upasarjana stands first."),("6.1.87",p('नीलोत्पल'),"a and u are together replaced by the guṇa vowel o."),("2.4.26",p('नीलोत्पल'),"The compound is neuter, like utpala."),am('नीलोत्पल'))
w=J([p('नञ्'),p('अश्व'),a('सु')])
F('sam','anasvah','अनश्वः','nañ-tatpuruṣa: na aśvaḥ','not a horse',("2.2.6",w,"The negative nañ is compounded with aśvaḥ."),sam(w,J([p('नञ्'),p('अश्व')])),*two(J([p('न')+'[ञ्]',p('अश्व')]),J([p('न'),p('अश्व')]),"The final ñ is an it-marker."),("6.3.73",J([p('अ'),p('अश्व')]),"The n of nañ is dropped and a remains."),("6.3.74",J([p('अ'),ag('न्'),p('अश्व')]),"aśva begins with a vowel, so it takes the augment nuṭ; only n remains."),su('अनश्व'))
w=J([p('कुम्भ'),p('कृ'),a('अण्')])
F('sam','kumbhakarah','कुम्भकारः','upapada-tatpuruṣa: kumbhaṃ karoti','potter',root('कृ','to do'),("3.2.1",w,"The object kumbha stands beside the root, so aṇ is added."),*two(J([p('कुम्भ'),p('कृ'),a('अ')+'[ण्]']),J([p('कुम्भ'),p('कृ'),a('अ')]),"The final ṇ is an it-marker.","The marker is elided, but the affix still counts as ṇit."),("7.2.115",J([p('कुम्भ'),p('का'),a('अ')]),"The affix is ṇit, so the final ṛ takes vṛddhi, which is ā."),("1.1.51",J([p('कुम्भ'),p('कार्'),a('अ')]),"The ā that replaces ṛ is at once followed by r."),("2.3.65",J([p('कुम्भ'),a('ङस्'),p('कार')]),"With the kṛt form kāra, the object takes the sixth case."),("2.2.19",J([p('कुम्भ'),a('ङस्'),p('कार')]),"The upapada kumbha is always compounded with kāra."),sam(J([p('कुम्भ'),a('ङस्'),p('कार')]),J([p('कुम्भ'),p('कार')])),su('कुम्भकार'))
w=J([p('पीत'),a('सु'),p('अम्बर'),a('सु')]); v=J([p('पीत'),p('अम्बर')])
F('sam','pitambarah','पीताम्बरः','bahuvrīhi: pītam ambaraṃ yasya saḥ','he whose garment is yellow, Viṣṇu',("2.2.23",w,"The compound made here is a bahuvrīhi."),("2.2.24",w,"The two words together describe someone else, whose garment is yellow."),sam(w,v),("2.2.35",v,"The qualifier pīta stands first."),("6.1.101",p('पीताम्बर'),"a and a are together replaced by long ā."),su('पीताम्बर'))
w=J([p('राम'),a('सु'),p('कृष्ण'),a('सु')]); v=J([p('रामकृष्ण'),a('औ')])
F('sam','ramakrsnau','रामकृष्णौ','itaretara-dvandva: rāmaś ca kṛṣṇaś ca','Rāma and Kṛṣṇa',("2.2.29",w,"The two are joined in the sense of ‘and’."),sam(w,J([p('राम'),p('कृष्ण')])),("1.4.22",p('रामकृष्ण'),"Two are meant: dual."),("4.1.2",v,"The first-case dual ending is au."),("6.1.102",v,"One long ā in place of both is due.",{"blockedBy":"6.1.104"}),("6.1.104",v,"Not after a before au. 6.1.102 is blocked.",{"blocks":"6.1.102"}),("6.1.88",pd('रामकृष्णौ'),"So a and au are together replaced by au."),("1.4.14",r('रामकृष्णौ'),"Ending in a sup, the form is a pada."))
w=J([p('कृष्ण'),a('ङस्'),p('उप')]); v=J([p('कृष्ण'),p('उप')]); u=J([p('उप'),p('कृष्ण')])
F('sam','upakrsnam','उपकृष्णम्','avyayībhāva: kṛṣṇasya samīpam','near Kṛṣṇa',("2.1.5",w,"The compound made here is an avyayībhāva."),("2.1.6",w,"The avyaya upa, in the sense ‘near’, is compounded with kṛṣṇasya."),sam(w,v),("1.2.43",v,"The rule names the avyaya in the first case, so upa is the upasarjana."),("2.2.30",u,"The upasarjana upa moves to the front."),("1.1.41",p('उपकृष्ण'),"An avyayībhāva is an avyaya."),("4.1.2",J([p('उपकृष्ण'),a('स्')+'[उ]']),"su, first case singular. Its u is a marker (1.3.2)."),("2.4.82",J([p('उपकृष्ण'),a('स्')+'[उ]']),"After an avyaya the ending would be dropped.",{"blockedBy":"2.4.83"}),("2.4.83",J([p('उपकृष्ण'),ad('अम्')]),"Not after an avyayībhāva in a: the ending becomes am. 2.4.82 is blocked.",{"blocks":"2.4.82"}),("6.1.107",r('उपकृष्णम्'),"The earlier vowel alone replaces both."))
# ---- sandhi
def sandhi(id,form,name,x,y,*st):
    w=J([pd(x),pd(y)]); F('sandhi',id,form,name,f"{x} + {y}",("1.4.109",w,"The two words are said without a pause: this is saṃhitā."),*st)
hd=lambda x,y:("6.1.72",J([pd(x),pd(y)]),"The rules that follow apply in saṃhitā.")
def one(id,form,name,x,y,s,g): sandhi(id,form,name,x,y,hd(x,y),(s,r(form),g))
one('ityadi','इत्यादि','yaṇ-sandhi','इति','आदि',"6.1.77","i becomes y before the vowel ā.")
one('ganesah','गणेशः','guṇa-sandhi','गण','ईशः',"6.1.87","a and ī are together replaced by e.")
one('suryodayah','सूर्योदयः','guṇa-sandhi','सूर्य','उदयः',"6.1.87","a and u are together replaced by o.")
one('ekaikam','एकैकम्','vṛddhi-sandhi','एक','एकम्',"6.1.88","a and e are together replaced by ai.")
one('vidyalayah','विद्यालयः','savarṇa-dīrgha-sandhi','विद्या','आलयः',"6.1.101","ā and ā are together replaced by one long ā.")
one('hareva','हरेऽव','pūrvarūpa-sandhi','हरे','अव',"6.1.109","After the final e of a pada, the short a merges into it. The sign ऽ shows where it was.")
F('sandhi','nayakah','नायकः','āyādi-sandhi','नै + अकः',("1.4.109",J([p('नै'),pd('अकः')]),"The sounds are in close contact: this is saṃhitā."),("6.1.72",J([p('नै'),pd('अकः')]),"The rules that follow apply in saṃhitā."),("6.1.78",r('नायकः'),"ai becomes āy before a vowel."))
sandhi('vagisah','वागीशः','jaśtva-sandhi','वाक्','ईशः',("8.2.39",r('वागीशः'),"The final k of the pada becomes g."))
sandhi('jagannathah','जगन्नाथः','anunāsika-sandhi','जगत्','नाथः',("8.2.39",J([pd('जगद्'),pd('नाथः')]),"The final t of the pada becomes d."),("8.4.45",r('जगन्नाथः'),"Before the nasal n, d becomes n. This is optional: जगद्नाथः is also allowed."))
sandhi('tattika','तट्टीका','ṣṭutva-sandhi','तत्','टीका',("8.2.39",J([pd('तद्'),pd('टीका')]),"The final t of the pada becomes d."),("8.4.41",J([pd('तड्'),pd('टीका')]),"Next to ṭ, d becomes ḍ."),("8.4.55",r('तट्टीका'),"Before the unvoiced ṭ, ḍ becomes ṭ."))
sandhi('harimvande','हरिं वन्दे','anusvāra-sandhi','हरिम्','वन्दे',("8.3.23",r('हरिं वन्दे'),"The final m of the pada becomes anusvāra before a consonant."))
ru=lambda x,y:("8.2.66",J([pd(x),ad('र्')+'[उ]',pd(y)]),"The final s of the pada becomes ru; its u is a marker.")
sandhi('ramasca','रामश्च','visarga and ścutva-sandhi','रामस्','च',ru('राम','च'),("8.3.15",J([pd('रामः'),pd('च')]),"Before the unvoiced c, r becomes visarga."),("8.3.34",J([pd('रामस्'),pd('च')]),"Visarga becomes s."),("8.4.40",r('रामश्च'),"Next to c, s becomes ś."))
sandhi('ramogacchati','रामो गच्छति','visarga-sandhi (utva)','रामस्','गच्छति',ru('राम','गच्छति'),("6.1.114",J([pd('राम'),ad('उ'),pd('गच्छति')]),"r stands between short a and the voiced g, so it becomes u."),("6.1.87",r('रामो गच्छति'),"a and u are together replaced by o."))
sandhi('sivorcyah','शिवोऽर्च्यः','visarga-sandhi (utva)','शिवस्','अर्च्यः',ru('शिव','अर्च्यः'),("6.1.113",J([pd('शिव'),ad('उ'),pd('अर्च्यः')]),"r stands between two short a’s, so it becomes u."),("6.1.87",J([pd('शिवो'),pd('अर्च्यः')]),"a and u are together replaced by o."),("6.1.109",r('शिवोऽर्च्यः'),"After the final o of a pada, the short a merges into it."))
# ---- kāraka
def kar(id,form,stem,name,ex,k,kg,v,vg,*st): F('karaka',id,form,name,ex,prat(stem),(k,p(stem),kg),(v,p(stem),vg),*st)
kar('gramam','ग्रामम्','ग्राम','karman, 2nd case','ग्रामं गच्छति, goes to the village',"1.4.49","The village is what the agent wants to reach: it is the karman.","2.3.2","The object is expressed: second case.",("4.1.2",J([p('ग्राम'),a('अम्')]),"The second-case singular ending is am."),("6.1.107",pd('ग्रामम्'),"The earlier vowel alone replaces both."),("1.4.14",r('ग्रामम्'),"Ending in a sup, the form is a pada."))
kar('banena','बाणेन','बाण','karaṇa, 3rd case','बाणेन हन्ति, kills with an arrow',"1.4.42","The arrow is the most effective means: it is the karaṇa.","2.3.18","The instrument is expressed: third case.",("4.1.2",J([p('बाण'),a('टा')]),"The third-case singular ending is ṭā."),("7.1.12",J([p('बाण'),ad('इन')]),"After a stem in a, ṭā becomes ina."),("6.1.87",pd('बाणेन'),"a and i are together replaced by e."),("1.4.14",r('बाणेन'),"Ending in a sup, the form is a pada."))
kar('vipraya','विप्राय','विप्र','sampradāna, 4th case','विप्राय गां ददाति, gives a cow to the brahmin',"1.4.32","The brahmin is the one meant to receive the gift: he is the sampradāna.","2.3.13","The sampradāna is expressed: fourth case.",("4.1.2",J([p('विप्र'),a('ङे')]),"The fourth-case singular ending is ṅe."),("7.1.13",J([p('विप्र'),ad('य')]),"After a stem in a, ṅe becomes ya."),("7.3.102",J([p('विप्रा'),ad('य')]),"The final a is lengthened before ya."),("1.4.14",r('विप्राय'),"Ending in a sup, the form is a pada."))
kar('vrksat','वृक्षात्','वृक्ष','apādāna, 5th case','वृक्षात् पर्णं पतति, a leaf falls from the tree',"1.4.24","The tree is the fixed point the leaf leaves: it is the apādāna.","2.3.28","The apādāna is expressed: fifth case.",("4.1.2",J([p('वृक्ष'),a('ङसि')]),"The fifth-case singular ending is ṅasi."),("7.1.12",J([p('वृक्ष'),ad('आत्')]),"After a stem in a, ṅasi becomes āt."),("6.1.101",pd('वृक्षात्'),"a and ā are together replaced by long ā."),("1.4.14",r('वृक्षात्'),"Ending in a sup, the form is a pada. In a pause वृक्षाद् is also allowed."))
kar('ramasya','रामस्य','राम','śeṣa, 6th case','रामस्य पुस्तकम्, Rāma’s book',"2.3.50","Owner and owned: a relation that is not a kāraka, so sixth case.","1.4.22","One is meant: singular.",("4.1.2",J([p('राम'),a('ङस्')]),"The sixth-case singular ending is ṅas."),("7.1.12",J([p('राम'),ad('स्य')]),"After a stem in a, ṅas becomes sya."),("1.4.14",r('रामस्य'),"Ending in a sup, the form is a pada."))
kar('grame','ग्रामे','ग्राम','adhikaraṇa, 7th case','ग्रामे वसति, lives in the village',"1.4.45","The village is the place of the action: it is the adhikaraṇa.","2.3.36","The adhikaraṇa is expressed: seventh case.",("4.1.2",J([p('ग्राम'),a('ङि')]),"The seventh-case singular ending is ṅi."),("1.3.8",p('ग्राम')+' + [ङ्]'+a('इ'),"The initial ṅ is an it-marker."),("1.3.9",J([p('ग्राम'),a('इ')]),"The marker is elided."),("6.1.87",pd('ग्रामे'),"a and i are together replaced by e."),("1.4.14",r('ग्रामे'),"Ending in a sup, the form is a pada."))

exec((R/'thesis_forms.py').read_text(encoding='utf-8'))
POEM=json.loads((R/'data/poem.json').read_text(encoding='utf-8'))
for n,d in enumerate(D):
    d['group']='Student' if n<start else 'Thesis' if n<start+nthesis else 'Poem'
    if d['id'] in POEM: d['at'],d['verse']=POEM[d['id']]

SEC={'dhyayam':'krt','atitheya':'tad','kutratya':'tad','bhavati':'tin'}
for d in base: d['sec']=SEC.get(d['id'],'pum')
order=['sandhi','pum','stri','nap','karaka','tin','krt','tad','sam']
rank={'Harkare':0,'Thesis':1,'Poem':1,'Student':2,'Paradigm':2}
ALL=sorted(base+D,key=lambda d:(order.index(d['sec']),rank[d['group']]))
used={s['s'] for d in ALL for s in d['steps']}; assert used==set(S),(used^set(S))
key=lambda s:tuple(map(int,s.split('.')))
(R/'data/sutras.json').write_text('{\n'+',\n'.join(f' {json.dumps(k)}:{json.dumps(S[k],ensure_ascii=False)}' for k in sorted(S,key=key))+'\n}\n')
(R/'data/derivations.json').write_text('[\n'+',\n'.join(json.dumps(d,ensure_ascii=False) for d in ALL)+'\n]\n')
from collections import Counter
print(len(ALL),'forms',sum(len(d['steps']) for d in ALL),'steps',len(S),'sutras',Counter(d['sec'] for d in ALL))
