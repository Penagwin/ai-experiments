var e=(e,t,n)=>`@media(min-height:${e}px) and (min-width:${t}px){#hud:not(.eyes)>:is(.clock,.tools,.bar,.map,.drawer,.card,.pop,.offer,.tape,.lapse,.cam,.help,.inked,.slip),#hud>:is(.cab,.bridge,.levers,.frame6,.dash,.errand){zoom:${n}}
#hud:not(.eyes)>.drawer{max-height:calc((100vh - ${210*n}px)/${n})}#hud:not(.eyes)>.card{max-height:calc((100vh - ${190*n}px)/${n})}#hud:not(.eyes)>:is(.drawer,.card).short{max-height:calc((50vh - ${64*n}px)/${n})}#hud>.help{max-height:calc(94vh/${n})}
#hud .note{bottom:${82*n}px}#hud.pilot .note{bottom:${216*n}px}#hud:is(.driving,.craning,.steering,.boxing) :is(.word,.aside){bottom:${188*n}px}#hud.worded:is(.driving,.craning,.steering,.boxing) .aside{bottom:calc(${188*n}px + var(--lift,50px))}}`,t=`
#hud .p{background:linear-gradient(165deg,rgba(25,16,9,.8),rgba(15,9,5,.86));border:0;border-radius:8px;box-shadow:0 0 0 1px rgba(226,184,104,.2),0 .5em 2.4em rgba(0,0,0,.36)}
#hud .p.plate:before,#hud .p.plate:after{display:none}
#hud .num,#hud .val,#hud .tile .v,#hud .tip b,#hud .fc b,#hud .errand b{font-family:Georgia,'Times New Roman',serif;font-variant-numeric:lining-nums tabular-nums;font-weight:400}
#hud .tile .v{font-size:20px;color:#fff1cd}#hud .tile{background:rgba(214,166,84,.07);border:0;border-radius:4px}
#hud h2{font-size:21px;letter-spacing:.045em;line-height:1.2;color:#ffe9b8}
#hud h3{border:0;padding:0 0 5px;font-style:italic;font-size:14px;letter-spacing:0;color:#d9c69c;background:linear-gradient(90deg,rgba(181,138,69,.8),rgba(181,138,69,.2) 60%,transparent) 0 100%/100% 1px no-repeat}
#hud .hd{padding-bottom:10px;margin-bottom:4px;background:linear-gradient(90deg,#b58a45,rgba(181,138,69,.3) 65%,transparent) 18px 100%/calc(100% - 36px) 1px no-repeat}
#hud .sub{font-style:italic;font-size:13px;color:#d9c69c}
#hud .p button,#hud .p select{background:rgba(214,166,84,.1);border:0;border-radius:4px;box-shadow:inset 0 0 0 1px rgba(226,184,104,.2);color:#f0e2bf}
#hud .p button:hover{filter:none;background:rgba(214,166,84,.28);color:#fff4d6}
#hud .p button.on{background:linear-gradient(160deg,#fbe3a6,#cf9d4b 58%,#a8782f);color:#2b1a08;text-shadow:0 1px 0 rgba(255,244,210,.55);box-shadow:0 0 0 1px #4a3110}
#hud .tools button:not(.on),#hud .bar button:not(.on),#hud .clock button:not(.on){background:none;box-shadow:none}#hud .tools button:not(.on):hover,#hud .bar button:not(.on):hover{background:rgba(214,166,84,.24)}
#hud .p button.closer,#hud .hd button,#hud .offer .shut{background:none;box-shadow:none}
#hud .cam .shut{background:radial-gradient(circle at 35% 30%,#ffe7ad,#b58a45 60%,#5b3f17);box-shadow:0 0 0 2px #6d4e22}
#hud .offer .down{background:linear-gradient(160deg,#fbe3a6,#cf9d4b 58%,#a8782f);color:#2b1a08;text-shadow:0 1px 0 rgba(255,244,210,.55);box-shadow:0 0 0 1px #4a3110,0 .15em .5em rgba(0,0,0,.4)}#hud .offer .down:hover{background:linear-gradient(160deg,#fff0c4,#dcaa56 58%,#b5843a);color:#2b1a08}
#hud .bar .sep{background:rgba(226,184,104,.28)}
#hud kbd{display:inline-grid;place-items:center;min-width:1.85em;height:1.85em;padding:0 .45em;border-radius:.36em;font:600 12px/1 Georgia,'Times New Roman',serif;font-style:normal;color:#2b1a08;text-shadow:0 1px 0 rgba(255,244,210,.55);background:linear-gradient(160deg,#fbe3a6,#cf9d4b 58%,#a8782f);border:0;box-shadow:0 0 0 1px #4a3110,0 .12em .1em rgba(0,0,0,.65),inset 0 0 0 1px rgba(255,244,205,.5)}
#hud .clock .t{font-size:27px;color:#ffe9b8}#hud .clock .d{font-style:italic;color:#d9c69c}
#hud .ticker{font-family:Georgia,'Times New Roman',serif;font-weight:400;font-size:14px;border:0;border-radius:2px;background:linear-gradient(#f3e8c8,#e2cf9c);box-shadow:0 .4em 1.4em rgba(0,0,0,.34)}
#hud .errand{border:0;border-radius:2px;background:linear-gradient(#f3e8c8,#e2cf9c)}
#hud .note{background:none;box-shadow:none;border:0;border-radius:0;padding:0 1em;font-size:max(15px,calc(var(--u)*1.06));line-height:1.42;font-style:italic;color:#f6e7c1;text-shadow:0 1px 2px rgba(0,0,0,.95),0 0 .8em rgba(0,0,0,.8),0 0 2em rgba(0,0,0,.45)}
#hud .p.note::after{content:'';display:block;width:auto;height:auto;box-shadow:none;position:absolute;z-index:-1;inset:-1.1em -3.2em;background:radial-gradient(closest-side,rgba(14,8,4,.56),rgba(14,8,4,.3) 55%,transparent);border-radius:50%}
#hud .help:focus-visible{outline:0}#hud .note kbd{font-style:normal;margin:0 .15em}
#hud .map .cap{background:none;box-shadow:none;height:auto;min-width:0;border-radius:0;text-shadow:none;font:italic 13px/1.3 Georgia,'Times New Roman',serif;color:#d9c69c}
`,n=e(1250,2e3,1.35)+e(1800,3e3,1.9)+`@media(max-width:560px) and (min-height:481px){#hud:is(.driving,.craning,.steering,.boxing) :is(.word,.aside),#hud.worded:is(.driving,.craning,.steering,.boxing) .aside{bottom:296px}#hud.worded:is(.driving,.craning,.steering,.boxing) .aside{bottom:370px}}
@media(max-height:480px){#hud:is(.driving,.craning,.steering,.boxing) :is(.word,.aside){bottom:auto;top:10px;max-width:44vw}#hud.worded:is(.driving,.craning,.steering,.boxing) .aside{bottom:auto;top:58px}#hud.touch.pilot .note{max-width:calc(100vw - 470px);text-wrap:balance}}`;export{n as LOOK_BIG,t as LOOK_CSS};