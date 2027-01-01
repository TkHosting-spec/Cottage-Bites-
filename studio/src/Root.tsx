import React from 'react';
import {Composition, continueRender, delayRender, staticFile} from 'remotion';
import {HoursProblem, HOURS_DURATION} from './hours/HoursProblem';
import {CompoundEffect} from './compound/CompoundEffect';
import {ConfidenceLoop} from './confidence/ConfidenceLoop';
import {Documentary, DOC_DURATION} from './doc/Documentary';
import {Thumbnail} from './doc/Thumbnail';
import {FirstHour} from './morning/FirstHour';
import {Switching} from './switching/Switching';
import {TkSting, STING_DURATION} from './brand/TkSting';
import {Identity} from './brand/Identity';
import {IdentityV3} from './brand/IdentityV3';
import {EmblemProfile} from './brand/Emblem';
import {Ledger} from './ledger/Ledger';
import {Habits} from './habits/Habits';
import {WinFirstHour} from './firsthour/WinFirstHour';
import {FocusOS} from './focus/FocusOS';
import {Documentary2, DOC2_DURATION} from './doc2/Documentary2';
import {Thumb2} from './doc2/Thumb2';
import {Approval} from './approval/Approval';
import {Approval2, AP2_SECONDS} from './approval2/Approval2';
import {Approval3, AP3_SECONDS} from './approval3/Approval3';
import {GoodEnough, GE_SECONDS} from './goodenough/GoodEnough';
import {FirstHour as FirstHour2, FH_SECONDS} from './firsthour2/FirstHour';
import {Interrupt, EI_SECONDS} from './interrupt/Interrupt';
import {Negotiate, NZ_SECONDS} from './negotiate/Negotiate';
import {Prepare, HP_SECONDS} from './prepare/Prepare';
import {Sabotage, SB_SECONDS} from './sabotage/Sabotage';
import {Value, VA_SECONDS} from './value/Value';
import {Larp, LP_SECONDS} from './larp/Larp';
import {Rehearse, RH_SECONDS} from './rehearse/Rehearse';
import {Opinions, OP_SECONDS} from './opinions/Opinions';
import {TimeFast, TF_SECONDS} from './timefast/TimeFast';
import {Boredom, BO_SECONDS} from './boredom/Boredom';
import {Boredom30, B30_SECONDS} from './boredom30/Boredom30';
import {Overload, OV_SECONDS} from './overload/Overload';
import {Middle, MI_SECONDS} from './middle/Middle';
import {Parents, PA_SECONDS} from './parents/Parents';
import {Parents2, PA2_SECONDS} from './parents2/Parents2';
import {Parents3, PA3_SECONDS} from './parents3/Parents3';
import {Repeat2, R2_SECONDS} from './repeat2/Repeat2';
import {Belief, BELIEF_SECONDS} from './belief/Belief';
import {FiveAm, FIVEAM_SECONDS} from './fiveam/FiveAm';
import {LockIn, LOCKIN_SECONDS} from './lockin/LockIn';
import {Damn, DAMN_SECONDS} from './damn/Damn';
import {Nobody, NOBODY_SECONDS} from './nobody/Nobody';
import {First1k, FIRST1K_SECONDS} from './first1k/First1k';
import {Patch002, PATCH002_SECONDS} from './patch2/Patch002';
import {Patch001, PATCH001_SECONDS} from './patch1/Patch001';
import {ZeroDec, ZERODEC_SECONDS} from './zerodec/ZeroDec';
import {ZeroDecV2, ZERODEC2_SECONDS} from './zerodec/ZeroDecV2';
import {Restart, RESTART_SECONDS} from './restart/Restart';
import {Morning, MORNING_SECONDS} from './mornhrs/Morning';
import {Perm, PERM_SECONDS} from './perm/Perm';
import {PermV2, PERM2_SECONDS} from './perm/PermV2';
import {Broke, BROKE_SECONDS} from './broke/Broke';
import {Tryzon1, TRYZON1_SECONDS} from './tryzon1/Tryzon1';
import {Tryzon2, TRYZON2_SECONDS} from './tryzon2/Tryzon2';
import {Tryzon3, TRYZON3_SECONDS} from './tryzon3/Tryzon3';
import {Tryzon4, TRYZON4_SECONDS} from './tryzon4/Tryzon4';
import {Tryzon5, TRYZON5_SECONDS} from './tryzon5/Tryzon5';
import {Tryzon6, TRYZON6_SECONDS} from './tryzon6/Tryzon6';
import {Tryzon7, TRYZON7_SECONDS} from './tryzon7/Tryzon7';
import {Tryzon8, TRYZON8_SECONDS} from './tryzon8/Tryzon8';
import {Tryzon9, TRYZON9_SECONDS} from './tryzon9/Tryzon9';
import {Tryzon10, TRYZON10_SECONDS} from './tryzon10/Tryzon10';
import {Tryzon11, TRYZON11_SECONDS} from './tryzon11/Tryzon11';
import {Tryzon12, TRYZON12_SECONDS} from './tryzon12/Tryzon12';
import {Tryzon13, TRYZON13_SECONDS} from './tryzon13/Tryzon13';
import {Tryzon14, TRYZON14_SECONDS} from './tryzon14/Tryzon14';
import {BrandFilm, BRAND1_SECONDS} from './brand1/BrandFilm';
import {Ad1, AD1_SECONDS} from './ad1/Ad1';
import {Ad2, AD2_SECONDS} from './ad2/Ad2';
import {Ad3, AD3_SECONDS} from './ad3/Ad3';
import {Easier, EASIER_SECONDS} from './easier/Easier';
import {MoreEnough, MORENOUGH_SECONDS} from './morenough/MoreEnough';
import {Claps, CLAPS_SECONDS} from './claps/Claps';
import {LookBroke, LOOKBROKE_SECONDS} from './lookbroke/LookBroke';
import {Circle, CIRCLE_SECONDS} from './circle/Circle';
import {CircleV2, CIRCLE2_SECONDS} from './circle/CircleV2';
import {CircleV3, CIRCLE3_SECONDS} from './circle/CircleV3';
import {CircleV4, CIRCLE4_SECONDS} from './circle/CircleV4';
import {Ad14, AD14_SECONDS} from './ad14/Ad14';
import {LookAway, LOOKAWAY_SECONDS} from './lookaway/LookAway';
import {Ad14v2, AD14V2_SECONDS} from './ad14/Ad14v2';
import {Ad15v2, AD15V2_SECONDS} from './ad15/Ad15v2';
import {Ad14v3, AD14V3_SECONDS} from './ad14/Ad14v3';
import {Ad15v3, AD15V3_SECONDS} from './ad15/Ad15v3';
import {Ad14v4, AD14V4_SECONDS} from './ad14/Ad14v4';
import {Ad15v4, AD15V4_SECONDS} from './ad15/Ad15v4';
import {Ad14v5, AD14V5_SECONDS} from './ad14/Ad14v5';
import {Ad15v5, AD15V5_SECONDS} from './ad15/Ad15v5';
import {Ad16, AD16_SECONDS} from './ad16/Ad16';
import {Ad14ny, AD14NY_SECONDS} from './ad14ny/Ad14ny';
import {Ad16ny, AD16NY_SECONDS} from './ad16ny/Ad16ny';
import {Ad14lux, AD14LUX_SECONDS} from './ad14ny/Ad14lux';
import {SystemLux, SYSTEMLUX_SECONDS} from './system/SystemLux';
import {Ad16mm, AD16MM_SECONDS} from './ad16mm/Ad16mm';
import {Ad15, AD15_SECONDS} from './ad15/Ad15';
import {DepthDemo, DEPTH_SECONDS} from './depthdemo/DepthDemo';
import {SellResult, SELLRESULT_SECONDS} from './sellresult/SellResult';
import {HandleIt, HANDLEIT_SECONDS} from './handleit/HandleIt';
import {HelpDesk, HELPDESK_SECONDS} from './helpdesk/HelpDesk';
import {System, SYSTEM_SECONDS} from './system/System';
import {SystemV2, SYSTEM2_SECONDS} from './system/SystemV2';
import {Stuck, STUCK_SECONDS} from './stuck/Stuck';
import {Bedtime, BEDTIME_SECONDS} from './bedtime/Bedtime';
import {WorstDays, WORSTDAYS_SECONDS} from './worstdays/WorstDays';
import {Room, ROOM_SECONDS} from './room/Room';
import {Diploma, DIPLOMA_SECONDS} from './diploma/Diploma';
import {FutureBill, FUTUREBILL_SECONDS} from './futurebill/FutureBill';
import {BackEnd, BACKEND_SECONDS} from './backend/BackEnd';
import {DecideOnce, DECIDEONCE_SECONDS} from './decideonce/DecideOnce';
import {PhoneCall, PHONECALL_SECONDS} from './phonecall/PhoneCall';
import {XHour, XHOUR_SECONDS} from './xhour/XHour';
import {Ad4, AD4_SECONDS} from './ad4/Ad4';
import {Ad5, AD5_SECONDS} from './ad5/Ad5';
import {Ad6, AD6_SECONDS} from './ad6/Ad6';
import {Ad7, AD7_SECONDS} from './ad7/Ad7';
import {Ad8, AD8_SECONDS} from './ad8/Ad8';
import {Ad9, AD9_SECONDS} from './ad9/Ad9';
import {Ad10, AD10_SECONDS} from './ad10/Ad10';
import {Ad11, AD11_SECONDS} from './ad11/Ad11';
import {Ad12, AD12_SECONDS} from './ad12/Ad12';
import {Ad13, AD13_SECONDS} from './ad13/Ad13';
import {Ad12 as Ad12Ref, AD12_SECONDS as AD12REF_SECONDS} from './ad12/Ad12Reference';
import {SelfPattern, SELFPATTERN_SECONDS} from './selfpattern/SelfPattern';
import {IncomeLie, INCOMELIE_SECONDS} from './incomelie/IncomeLie';
import {JustStart, JUSTSTART_SECONDS} from './juststart/JustStart';
import {ComfortCost, COMFORTCOST_SECONDS} from './comfortcost/ComfortCost';
import {Ideas, IDEAS_SECONDS} from './ideas/Ideas';
import {Indecision, INDECISION_SECONDS} from './indecision/Indecision';
import {BusyMoney, BUSYMONEY_SECONDS} from './busymoney/BusyMoney';
import {Bad, BAD_SECONDS} from './bad/Bad';
import {Twice, TWICE_SECONDS} from './twice/Twice';
import {Yes, YES_SECONDS} from './yes/Yes';
import {ZeroDecision} from './zerodecision/ZeroDecision';
import {ZeroDecisionSheet} from './zerodecision/Sheet';
import {KnowDo, KnowDoSheet} from './knowdo/KnowDo';
import {Pattern, PatternSheet} from './pattern/Pattern';
import {Documentary3, DOC3_DURATION} from './doc3/Documentary3';
import {Documentary4, DOC4_DURATION} from './doc4/Documentary4';
import {Thumb4} from './doc4/Thumb4';
import {Sheet4} from './doc4/Sheet4';
import {Sheet3} from './doc3/Sheet3';
import {Thumb3} from './doc3/Thumb3';
import {FirstDollar, FD_DURATION} from './firstdollar/FirstDollar';
import {ComfortTax, CT_DURATION} from './comfort/ComfortTax';
import {EnvTrain, ET_DURATION} from './envtrain/EnvTrain';
import {Beginner, BG_DURATION} from './beginner/Beginner';
import {Tonight, TN_DURATION} from './tonight/Tonight';
import {Busy, BZ_DURATION} from './busy/Busy';
import {PayFirst, PF_DURATION} from './payfirst/PayFirst';
import {Quiet, QW_DURATION} from './quiet/Quiet';
import {Quiet2, Q2_DURATION} from './quiet2/Quiet2';
import {Doc, DOC_SECONDS} from './richer/Doc';
import {HabitsDoc, HB_SECONDS} from './repeat/Doc';
import {AmbitionDoc, AMB_SECONDS} from './ambition/Doc';
import {HabitsThumb} from './repeat/Thumb';
import {HabitsThumb2} from './repeat/Thumb2';
import {RicherThumb} from './richer/Thumb';
import {AmbitionThumb} from './ambition/Thumb';
import {BrandFilm1, BF1_SECONDS} from './brandfilm/BrandFilm1';
import {LuxFilm1, LUX1_FPS, LUX1_SECONDS} from './luxury/LuxFilm1';
import {HabitsReel1, REEL1_SECONDS} from './reel/HabitsReel1';
import {Looking, LOOKING_SECONDS} from './looking/Looking';
import {Looking2, LOOKING2_SECONDS} from './looking2/Looking2';
import {Routine, ROUTINE_SECONDS} from './routine/Routine';
import {Deserve, DESERVE_SECONDS} from './deserve/Deserve';
import {Monday, MONDAY_SECONDS} from './monday/Monday';
import {Multitask, MULTITASK_SECONDS} from './multitask/Multitask';
import {Ordinary, ORDINARY_SECONDS} from './ordinary/Ordinary';
import {FirstVersion, FIRSTVER_SECONDS} from './firstver/FirstVersion';
import {Diary, DIARY_SECONDS} from './diary/Diary';
import {Short} from './shorts/Short';
import Q3TL from './shorts/quiet3.json';
import AP3TL from './shorts/autopilot3.json';
import {Autopilot, AP_SECONDS} from './autopilot/Autopilot';

// Load the guide's typefaces before any frame is captured.
const fontHandle = delayRender('Loading fonts');
const faces: [string, string, string][] = [
  ['Prata', 'fonts/prata.woff2', '400'],
  ['Outfit', 'fonts3d/Outfit_300Light.ttf', '300'],
  ['Outfit', 'fonts3d/Outfit_500Medium.ttf', '500'],
  ['Outfit', 'fonts3d/Outfit_700Bold.ttf', '600'],
  ['Outfit', 'fonts3d/Outfit_700Bold.ttf', '700'],
  ['Outfit', 'fonts3d/Outfit_800ExtraBold.ttf', '800'],
  ['Raleway', 'fonts/raleway-200.woff2', '200'],
  ['Raleway', 'fonts/raleway-300.woff2', '300'],
  ['Raleway', 'fonts/raleway-500.woff2', '500'],
  ['Raleway', 'fonts/raleway-600.woff2', '600'],
  ['Barlow', 'fonts/barlow-300.woff2', '300'],
  ['Barlow', 'fonts/barlow-400.woff2', '400'],
  ['Barlow', 'fonts/barlow-500.woff2', '500'],
  ['Barlow', 'fonts/barlow-600.woff2', '600'],
  ['Barlow', 'fonts/barlow-700.woff2', '700'],
  ['Barlow', 'fonts/barlow-800.woff2', '800'],
  ['Barlow', 'fonts/barlow-700.woff2', '700'],
  ['Barlow', 'fonts/barlow-800.woff2', '800'],
  ['Plus Jakarta Sans', 'fonts/jakarta-400.woff2', '400'],
  ['Plus Jakarta Sans', 'fonts/jakarta-500.woff2', '500'],
  ['Plus Jakarta Sans', 'fonts/jakarta-600.woff2', '600'],
  ['Plus Jakarta Sans', 'fonts/jakarta-700.woff2', '700'],
  ['Plus Jakarta Sans', 'fonts/jakarta-800.woff2', '800'],
  ['Unbounded', 'fonts/unbounded-500.woff2', '500'],
  ['Unbounded', 'fonts/unbounded-600.woff2', '600'],
  ['Unbounded', 'fonts/unbounded-700.woff2', '700'],
  ['Unbounded', 'fonts/unbounded-800.woff2', '800'],
  ['Open Sans', 'fonts/opensans-400.woff2', '400'],
  ['Open Sans', 'fonts/opensans-600.woff2', '600'],
  ['Open Sans', 'fonts/opensans-700.woff2', '700'],
  ['DM Sans', 'fonts/dmsans-400.woff2', '400'],
  ['DM Sans', 'fonts/dmsans-500.woff2', '500'],
  ['DM Sans', 'fonts/dmsans-700.woff2', '700'],
  ['Inter', 'fonts/inter-400.woff2', '400'],
  ['Inter', 'fonts/inter-500.woff2', '500'],
  ['Inter', 'fonts/inter-600.woff2', '600'],
  ['Inter', 'fonts/inter-700.woff2', '700'],
  ['Montserrat', 'fonts/montserrat-300.woff2', '300'],
  ['Montserrat', 'fonts/montserrat-400.woff2', '400'],
  ['Montserrat', 'fonts/montserrat-500.woff2', '500'],
  ['Montserrat', 'fonts/montserrat-600.woff2', '600'],
  ['Montserrat', 'fonts/montserrat-700.woff2', '700'],
];
Promise.all([
  ...faces.map(([family, file, weight]) => new FontFace(family, `url(${staticFile(file)}) format('woff2')`, {weight}).load()),
  new FontFace('Archivo', `url(${staticFile('fonts/archivo-var.woff2')}) format('woff2')`, {weight: '100 900', stretch: '62% 125%'}).load(),
])
  .then((loaded) => {
    loaded.forEach((ff) => document.fonts.add(ff));
    continueRender(fontHandle);
  })
  .catch((e) => {
    console.error(e);
    continueRender(fontHandle);
  });

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="EnvTrain" component={EnvTrain} durationInFrames={ET_DURATION * 60} fps={60} width={1080} height={1920} />
    <Composition id="Autopilot" component={Autopilot} durationInFrames={Math.round(AP_SECONDS * 60)} fps={60} width={1080} height={1920} defaultProps={{audio: 'autopilot/final-fast.wav'}} />
    <Composition id="AutopilotBranded" component={Autopilot} durationInFrames={Math.round((AP_SECONDS + 3) * 60)} fps={60} width={1080} height={1920} defaultProps={{branded: true, audio: 'autopilot/final-fast-branded.wav'}} />
    <Composition id="AutopilotPreview" component={Autopilot} durationInFrames={Math.round(AP_SECONDS * 30)} fps={30} width={1080} height={1920} defaultProps={{withAudio: false}} />
    <Composition id="RicherDoc" component={Doc} durationInFrames={Math.round(DOC_SECONDS * 120)} fps={120} width={1920} height={1080} defaultProps={{audio: undefined as string | undefined}} />
    <Composition id="RicherDoc60" component={Doc} durationInFrames={Math.round(DOC_SECONDS * 60)} fps={60} width={1920} height={1080} defaultProps={{audio: undefined as string | undefined}} />
    <Composition id="Quiet3" component={Short} durationInFrames={Math.round((Q3TL as any).duration * 60)} fps={60} width={1080} height={1920} defaultProps={{tl: Q3TL as any, audio: 'quiet3/final.wav' as string | undefined}} />
    <Composition id="Autopilot3" component={Short} durationInFrames={Math.round((AP3TL as any).duration * 60)} fps={60} width={1080} height={1920} defaultProps={{tl: AP3TL as any, audio: 'autopilot/final3.wav' as string | undefined}} />
    <Composition id="Prepare" component={Prepare} durationInFrames={Math.round(HP_SECONDS * 60)} fps={60} width={1080} height={1920} defaultProps={{audio: undefined as string | undefined}} />
    <Composition id="Sabotage" component={Sabotage} durationInFrames={Math.round(SB_SECONDS * 60)} fps={60} width={1080} height={1920} defaultProps={{audio: undefined as string | undefined}} />
    <Composition id="Value" component={Value} durationInFrames={Math.round(VA_SECONDS * 60)} fps={60} width={1080} height={1920} defaultProps={{audio: undefined as string | undefined}} />
    <Composition id="Larp" component={Larp} durationInFrames={Math.round(LP_SECONDS * 60)} fps={60} width={1080} height={1920} defaultProps={{audio: undefined as string | undefined}} />
    <Composition id="Rehearse" component={Rehearse} durationInFrames={Math.round(RH_SECONDS * 60)} fps={60} width={1080} height={1920} defaultProps={{audio: undefined as string | undefined}} />
    <Composition id="Opinions" component={Opinions} durationInFrames={Math.round(OP_SECONDS * 60)} fps={60} width={1080} height={1920} defaultProps={{audio: undefined as string | undefined}} />
    <Composition id="TimeFast" component={TimeFast} durationInFrames={Math.round(TF_SECONDS * 60)} fps={60} width={1080} height={1920} defaultProps={{audio: undefined as string | undefined}} />
    <Composition id="Boredom" component={Boredom} durationInFrames={Math.round(BO_SECONDS * 60)} fps={60} width={1080} height={1920} defaultProps={{audio: undefined as string | undefined}} />
    <Composition id="Boredom30" component={Boredom30} durationInFrames={Math.round(B30_SECONDS * 60)} fps={60} width={1080} height={1920} defaultProps={{audio: undefined as string | undefined}} />
    <Composition id="Overload" component={Overload} durationInFrames={Math.round(OV_SECONDS * 60)} fps={60} width={1080} height={1920} defaultProps={{audio: undefined as string | undefined}} />
    <Composition id="Middle" component={Middle} durationInFrames={Math.round(MI_SECONDS * 60)} fps={60} width={1080} height={1920} defaultProps={{audio: undefined as string | undefined}} />
    <Composition id="Parents" component={Parents} durationInFrames={Math.round(PA_SECONDS * 60)} fps={60} width={1080} height={1920} defaultProps={{audio: undefined as string | undefined}} />
    <Composition id="Parents2" component={Parents2} durationInFrames={Math.round(PA2_SECONDS * 60)} fps={60} width={1080} height={1920} defaultProps={{audio: undefined as string | undefined}} />
    <Composition id="Parents3" component={Parents3} durationInFrames={Math.round(PA3_SECONDS * 60)} fps={60} width={1080} height={1920} defaultProps={{audio: undefined as string | undefined}} />
    <Composition id="Repeat2" component={Repeat2} durationInFrames={Math.round(R2_SECONDS * 60)} fps={60} width={1080} height={1920} defaultProps={{audio: undefined as string | undefined}} />
    <Composition id="Belief" component={Belief} durationInFrames={Math.round(BELIEF_SECONDS * 60)} fps={60} width={1080} height={1920} defaultProps={{audio: undefined as string | undefined}} />
    <Composition id="FiveAm" component={FiveAm} durationInFrames={Math.round(FIVEAM_SECONDS * 60)} fps={60} width={1080} height={1920} defaultProps={{audio: undefined as string | undefined}} />
    <Composition id="LockIn" component={LockIn} durationInFrames={Math.round(LOCKIN_SECONDS * 60)} fps={60} width={1080} height={1920} defaultProps={{audio: undefined as string | undefined}} />
    <Composition id="Damn" component={Damn} durationInFrames={Math.round(DAMN_SECONDS * 60)} fps={60} width={1080} height={1920} defaultProps={{audio: undefined as string | undefined}} />
    <Composition id="Nobody" component={Nobody} durationInFrames={Math.round(NOBODY_SECONDS * 60)} fps={60} width={1080} height={1920} defaultProps={{audio: undefined as string | undefined}} />
    <Composition id="First1k" component={First1k} durationInFrames={Math.round(FIRST1K_SECONDS * 60)} fps={60} width={1080} height={1920} defaultProps={{audio: undefined as string | undefined}} />
    <Composition id="Patch002" component={Patch002} durationInFrames={Math.round(PATCH002_SECONDS * 60)} fps={60} width={1080} height={1920} defaultProps={{audio: undefined as string | undefined}} />
    <Composition id="Patch001" component={Patch001} durationInFrames={Math.round(PATCH001_SECONDS * 60)} fps={60} width={1080} height={1920} defaultProps={{audio: undefined as string | undefined}} />
    <Composition id="ZeroDec" component={ZeroDec} durationInFrames={Math.round(ZERODEC_SECONDS * 60)} fps={60} width={1080} height={1920} defaultProps={{audio: undefined as string | undefined}} />
    <Composition id="ZeroDecV2" component={ZeroDecV2} durationInFrames={Math.round(ZERODEC2_SECONDS * 60)} fps={60} width={1080} height={1920} defaultProps={{audio: undefined as string | undefined}} />
    <Composition id="Restart" component={Restart} durationInFrames={Math.round(RESTART_SECONDS * 60)} fps={60} width={1080} height={1920} defaultProps={{audio: undefined as string | undefined}} />
    <Composition id="Morning" component={Morning} durationInFrames={Math.round(MORNING_SECONDS * 60)} fps={60} width={1080} height={1920} defaultProps={{audio: undefined as string | undefined}} />
    <Composition id="Perm" component={Perm} durationInFrames={Math.round(PERM_SECONDS * 60)} fps={60} width={1080} height={1920} defaultProps={{audio: undefined as string | undefined}} />
    <Composition id="PermV2" component={PermV2} durationInFrames={Math.round(PERM2_SECONDS * 60)} fps={60} width={1080} height={1920} defaultProps={{audio: undefined as string | undefined}} />
    <Composition id="Broke" component={Broke} durationInFrames={Math.round(BROKE_SECONDS * 60)} fps={60} width={1080} height={1920} defaultProps={{audio: undefined as string | undefined}} />
    <Composition id="Tryzon1" component={Tryzon1} durationInFrames={Math.round(TRYZON1_SECONDS * 60)} fps={60} width={1920} height={1080} defaultProps={{audio: undefined as string | undefined}} />
    <Composition id="Tryzon2" component={Tryzon2} durationInFrames={Math.round(TRYZON2_SECONDS * 60)} fps={60} width={1920} height={1080} defaultProps={{audio: undefined as string | undefined}} />
    <Composition id="Tryzon3" component={Tryzon3} durationInFrames={Math.round(TRYZON3_SECONDS * 60)} fps={60} width={1920} height={1080} defaultProps={{audio: undefined as string | undefined}} />
    <Composition id="Tryzon4" component={Tryzon4} durationInFrames={Math.round(TRYZON4_SECONDS * 60)} fps={60} width={1920} height={1080} defaultProps={{audio: undefined as string | undefined}} />
    <Composition id="Tryzon5" component={Tryzon5} durationInFrames={Math.round(TRYZON5_SECONDS * 60)} fps={60} width={1920} height={1080} defaultProps={{audio: undefined as string | undefined}} />
    <Composition id="Tryzon6" component={Tryzon6} durationInFrames={Math.round(TRYZON6_SECONDS * 60)} fps={60} width={1920} height={1080} defaultProps={{audio: undefined as string | undefined}} />
    <Composition id="Tryzon7" component={Tryzon7} durationInFrames={Math.round(TRYZON7_SECONDS * 60)} fps={60} width={1920} height={1080} defaultProps={{audio: undefined as string | undefined}} />
    <Composition id="Tryzon8" component={Tryzon8} durationInFrames={Math.round(TRYZON8_SECONDS * 60)} fps={60} width={1920} height={1080} defaultProps={{audio: undefined as string | undefined}} />
    <Composition id="Tryzon9" component={Tryzon9} durationInFrames={Math.round(TRYZON9_SECONDS * 60)} fps={60} width={1920} height={1080} defaultProps={{audio: undefined as string | undefined}} />
    <Composition id="Tryzon10" component={Tryzon10} durationInFrames={Math.round(TRYZON10_SECONDS * 60)} fps={60} width={1920} height={1080} defaultProps={{audio: undefined as string | undefined}} />
    <Composition id="Tryzon11" component={Tryzon11} durationInFrames={Math.round(TRYZON11_SECONDS * 60)} fps={60} width={1920} height={1080} defaultProps={{audio: undefined as string | undefined}} />
    <Composition id="Tryzon12" component={Tryzon12} durationInFrames={Math.round(TRYZON12_SECONDS * 60)} fps={60} width={1920} height={1080} defaultProps={{audio: undefined as string | undefined}} />
    <Composition id="Tryzon13" component={Tryzon13} durationInFrames={Math.round(TRYZON13_SECONDS * 60)} fps={60} width={1920} height={1080} defaultProps={{audio: undefined as string | undefined}} />
    <Composition id="Tryzon14" component={Tryzon14} durationInFrames={Math.round(TRYZON14_SECONDS * 60)} fps={60} width={1920} height={1080} defaultProps={{audio: undefined as string | undefined}} />
    <Composition id="BrandYouBuiltIt" component={BrandFilm} durationInFrames={Math.round(BRAND1_SECONDS * 60)} fps={60} width={1080} height={1920} defaultProps={{audio: undefined as string | undefined}} />
    <Composition id="Ad1" component={Ad1} durationInFrames={Math.round(AD1_SECONDS * 60)} fps={60} width={1080} height={1920} defaultProps={{audio: undefined as string | undefined}} />
    <Composition id="Ad2" component={Ad2} durationInFrames={Math.round(AD2_SECONDS * 60)} fps={60} width={1080} height={1920} defaultProps={{audio: undefined as string | undefined}} />
    <Composition id="Ad3" component={Ad3} durationInFrames={Math.round(AD3_SECONDS * 60)} fps={60} width={1080} height={1920} defaultProps={{audio: undefined as string | undefined}} />
    <Composition id="Easier" component={Easier} durationInFrames={Math.round(EASIER_SECONDS * 60)} fps={60} width={1080} height={1920} defaultProps={{audio: undefined as string | undefined}} />
    <Composition id="MoreEnough" component={MoreEnough} durationInFrames={Math.round(MORENOUGH_SECONDS * 60)} fps={60} width={1080} height={1920} defaultProps={{audio: undefined as string | undefined}} />
    <Composition id="LookBroke" component={LookBroke} durationInFrames={Math.round(LOOKBROKE_SECONDS * 60)} fps={60} width={1080} height={1920} defaultProps={{audio: undefined as string | undefined}} />
    <Composition id="Circle" component={Circle} durationInFrames={Math.round(CIRCLE_SECONDS * 60)} fps={60} width={1080} height={1920} defaultProps={{audio: undefined as string | undefined}} />
    <Composition id="DepthDemo" component={DepthDemo} durationInFrames={Math.round(DEPTH_SECONDS * 60)} fps={60} width={1080} height={1920} defaultProps={{audio: undefined as string | undefined}} />
    <Composition id="Ad14v2" component={Ad14v2} durationInFrames={Math.round(AD14V2_SECONDS * 60)} fps={60} width={1080} height={1920} defaultProps={{audio: 'ad14/final.wav' as string | undefined}} />
    <Composition id="Ad15v2" component={Ad15v2} durationInFrames={Math.round(AD15V2_SECONDS * 60)} fps={60} width={1080} height={1920} defaultProps={{audio: 'ad15/final.wav' as string | undefined}} />
    <Composition id="Ad14v3" component={Ad14v3} durationInFrames={Math.round(AD14V3_SECONDS * 60)} fps={60} width={1080} height={1920} defaultProps={{audio: 'ad14/final.wav' as string | undefined}} />
    <Composition id="Ad14v4" component={Ad14v4} durationInFrames={Math.round(AD14V4_SECONDS * 60)} fps={60} width={1080} height={1920} defaultProps={{audio: 'ad14/final.wav' as string | undefined}} />
    <Composition id="Ad14v5" component={Ad14v5} durationInFrames={Math.round(AD14V5_SECONDS * 60)} fps={60} width={1080} height={1920} defaultProps={{audio: 'ad14/final.wav' as string | undefined}} />
    <Composition id="Ad15v3" component={Ad15v3} durationInFrames={Math.round(AD15V3_SECONDS * 60)} fps={60} width={1080} height={1920} defaultProps={{audio: 'ad15/final.wav' as string | undefined}} />
    <Composition id="Ad15v4" component={Ad15v4} durationInFrames={Math.round(AD15V4_SECONDS * 60)} fps={60} width={1080} height={1920} defaultProps={{audio: 'ad15/final.wav' as string | undefined}} />
    <Composition id="Ad15v5" component={Ad15v5} durationInFrames={Math.round(AD15V5_SECONDS * 60)} fps={60} width={1080} height={1920} defaultProps={{audio: 'ad15/final.wav' as string | undefined}} />
    <Composition id="Ad16" component={Ad16} durationInFrames={Math.round(AD16_SECONDS * 60)} fps={60} width={1080} height={1920} defaultProps={{audio: 'ad16/final.wav' as string | undefined}} />
    <Composition id="Ad14ny" component={Ad14ny} durationInFrames={Math.round(AD14NY_SECONDS * 60)} fps={60} width={1080} height={1920} defaultProps={{audio: 'ad14ny/final.wav' as string | undefined}} />
    <Composition id="Ad16ny" component={Ad16ny} durationInFrames={Math.round(AD16NY_SECONDS * 60)} fps={60} width={1080} height={1920} defaultProps={{audio: 'ad16ny/final.wav' as string | undefined}} />
    <Composition id="Ad14lux" component={Ad14lux} durationInFrames={Math.round(AD14LUX_SECONDS * 60)} fps={60} width={1080} height={1920} defaultProps={{audio: 'ad14ny/final.wav' as string | undefined}} />
    <Composition id="SystemLux" component={SystemLux} durationInFrames={Math.round(SYSTEMLUX_SECONDS * 60)} fps={60} width={1080} height={1920} defaultProps={{audio: 'system/final.wav' as string | undefined}} />
    <Composition id="Ad16mm" component={Ad16mm} durationInFrames={Math.round(AD16MM_SECONDS * 60)} fps={60} width={1080} height={1920} defaultProps={{audio: 'ad16mm/final.wav' as string | undefined}} />
    <Composition id="SystemV2" component={SystemV2} durationInFrames={Math.round(SYSTEM2_SECONDS * 60)} fps={60} width={1080} height={1920} defaultProps={{audio: 'system/final.wav' as string | undefined}} />
    <Composition id="LookAway" component={LookAway} durationInFrames={Math.round(LOOKAWAY_SECONDS * 60)} fps={60} width={1080} height={1920} defaultProps={{audio: undefined as string | undefined}} />
    <Composition id="Ad14" component={Ad14} durationInFrames={Math.round(AD14_SECONDS * 60)} fps={60} width={1080} height={1920} defaultProps={{audio: undefined as string | undefined}} />
    <Composition id="Ad15" component={Ad15} durationInFrames={Math.round(AD15_SECONDS * 60)} fps={60} width={1080} height={1920} defaultProps={{audio: undefined as string | undefined}} />
    <Composition id="CircleV4" component={CircleV4} durationInFrames={Math.round(CIRCLE4_SECONDS * 60)} fps={60} width={1080} height={1920} defaultProps={{audio: undefined as string | undefined}} />
    <Composition id="CircleV3" component={CircleV3} durationInFrames={Math.round(CIRCLE3_SECONDS * 60)} fps={60} width={1080} height={1920} defaultProps={{audio: undefined as string | undefined}} />
    <Composition id="CircleV2" component={CircleV2} durationInFrames={Math.round(CIRCLE2_SECONDS * 60)} fps={60} width={1080} height={1920} defaultProps={{audio: undefined as string | undefined}} />
    <Composition id="SellResult" component={SellResult} durationInFrames={Math.round(SELLRESULT_SECONDS * 60)} fps={60} width={1080} height={1920} defaultProps={{audio: undefined as string | undefined}} />
    <Composition id="HandleIt" component={HandleIt} durationInFrames={Math.round(HANDLEIT_SECONDS * 60)} fps={60} width={1080} height={1920} defaultProps={{audio: undefined as string | undefined}} />
    <Composition id="HelpDesk" component={HelpDesk} durationInFrames={Math.round(HELPDESK_SECONDS * 60)} fps={60} width={1080} height={1920} defaultProps={{audio: undefined as string | undefined}} />
    <Composition id="System" component={System} durationInFrames={Math.round(SYSTEM_SECONDS * 60)} fps={60} width={1080} height={1920} defaultProps={{audio: undefined as string | undefined}} />
    <Composition id="Stuck" component={Stuck} durationInFrames={Math.round(STUCK_SECONDS * 60)} fps={60} width={1080} height={1920} defaultProps={{audio: undefined as string | undefined}} />
    <Composition id="Bedtime" component={Bedtime} durationInFrames={Math.round(BEDTIME_SECONDS * 60)} fps={60} width={1080} height={1920} defaultProps={{audio: undefined as string | undefined}} />
    <Composition id="WorstDays" component={WorstDays} durationInFrames={Math.round(WORSTDAYS_SECONDS * 60)} fps={60} width={1080} height={1920} defaultProps={{audio: undefined as string | undefined}} />
    <Composition id="Room" component={Room} durationInFrames={Math.round(ROOM_SECONDS * 60)} fps={60} width={1080} height={1920} defaultProps={{audio: undefined as string | undefined}} />
    <Composition id="Claps" component={Claps} durationInFrames={Math.round(CLAPS_SECONDS * 60)} fps={60} width={1080} height={1920} defaultProps={{audio: undefined as string | undefined}} />
    <Composition id="Diploma" component={Diploma} durationInFrames={Math.round(DIPLOMA_SECONDS * 60)} fps={60} width={1080} height={1920} defaultProps={{audio: undefined as string | undefined}} />
    <Composition id="FutureBill" component={FutureBill} durationInFrames={Math.round(FUTUREBILL_SECONDS * 60)} fps={60} width={1080} height={1920} defaultProps={{audio: undefined as string | undefined}} />
    <Composition id="BackEnd" component={BackEnd} durationInFrames={Math.round(BACKEND_SECONDS * 60)} fps={60} width={1080} height={1920} defaultProps={{audio: undefined as string | undefined}} />
    <Composition id="DecideOnce" component={DecideOnce} durationInFrames={Math.round(DECIDEONCE_SECONDS * 60)} fps={60} width={1080} height={1920} defaultProps={{audio: undefined as string | undefined}} />
    <Composition id="PhoneCall" component={PhoneCall} durationInFrames={Math.round(PHONECALL_SECONDS * 60)} fps={60} width={1080} height={1920} defaultProps={{audio: undefined as string | undefined}} />
    <Composition id="XHour" component={XHour} durationInFrames={Math.round(XHOUR_SECONDS * 60)} fps={60} width={1080} height={1920} defaultProps={{audio: undefined as string | undefined}} />
    <Composition id="Ad4" component={Ad4} durationInFrames={Math.round(AD4_SECONDS * 60)} fps={60} width={1080} height={1920} defaultProps={{audio: undefined as string | undefined}} />
    <Composition id="Ad5" component={Ad5} durationInFrames={Math.round(AD5_SECONDS * 60)} fps={60} width={1080} height={1920} defaultProps={{audio: undefined as string | undefined}} />
    <Composition id="Ad7" component={Ad7} durationInFrames={Math.round(AD7_SECONDS * 60)} fps={60} width={1080} height={1920} defaultProps={{audio: undefined as string | undefined}} />
    <Composition id="Ad8" component={Ad8} durationInFrames={Math.round(AD8_SECONDS * 60)} fps={60} width={1080} height={1920} defaultProps={{audio: undefined as string | undefined}} />
    <Composition id="Ad9" component={Ad9} durationInFrames={Math.round(AD9_SECONDS * 60)} fps={60} width={1080} height={1920} defaultProps={{audio: undefined as string | undefined}} />
    <Composition id="Ad10" component={Ad10} durationInFrames={Math.round(AD10_SECONDS * 60)} fps={60} width={1080} height={1920} defaultProps={{audio: undefined as string | undefined}} />
    <Composition id="Ad11" component={Ad11} durationInFrames={Math.round(AD11_SECONDS * 60)} fps={60} width={1080} height={1920} defaultProps={{audio: undefined as string | undefined}} />
    <Composition id="Ad12Ref" component={Ad12Ref} durationInFrames={Math.round(AD12REF_SECONDS * 60)} fps={60} width={1920} height={1080} defaultProps={{audio: undefined as string | undefined}} />
    <Composition id="Ad13" component={Ad13} durationInFrames={Math.round(AD13_SECONDS * 60)} fps={60} width={1080} height={1920} defaultProps={{audio: undefined as string | undefined}} />
    <Composition id="Ad12" component={Ad12} durationInFrames={Math.round(AD12_SECONDS * 60)} fps={60} width={1080} height={1920} defaultProps={{audio: undefined as string | undefined}} />
      <Composition id="Ad6" component={Ad6} durationInFrames={Math.round(AD6_SECONDS * 60)} fps={60} width={1080} height={1920} defaultProps={{audio: undefined as string | undefined}} />
    <Composition id="IncomeLie" component={IncomeLie} durationInFrames={Math.round(INCOMELIE_SECONDS * 60)} fps={60} width={1080} height={1920} defaultProps={{audio: undefined as string | undefined}} />
    <Composition id="JustStart" component={JustStart} durationInFrames={Math.round(JUSTSTART_SECONDS * 60)} fps={60} width={1080} height={1920} defaultProps={{audio: undefined as string | undefined}} />
    <Composition id="ComfortCost" component={ComfortCost} durationInFrames={Math.round(COMFORTCOST_SECONDS * 60)} fps={60} width={1080} height={1920} defaultProps={{audio: undefined as string | undefined}} />
    <Composition id="Ideas" component={Ideas} durationInFrames={Math.round(IDEAS_SECONDS * 60)} fps={60} width={1080} height={1920} defaultProps={{audio: undefined as string | undefined}} />
    <Composition id="Indecision" component={Indecision} durationInFrames={Math.round(INDECISION_SECONDS * 60)} fps={60} width={1080} height={1920} defaultProps={{audio: undefined as string | undefined}} />
    <Composition id="BusyMoney" component={BusyMoney} durationInFrames={Math.round(BUSYMONEY_SECONDS * 60)} fps={60} width={1080} height={1920} defaultProps={{audio: undefined as string | undefined}} />
    <Composition id="Bad" component={Bad} durationInFrames={Math.round(BAD_SECONDS * 60)} fps={60} width={1080} height={1920} defaultProps={{audio: undefined as string | undefined}} />
    <Composition id="Twice" component={Twice} durationInFrames={Math.round(TWICE_SECONDS * 60)} fps={60} width={1080} height={1920} defaultProps={{audio: undefined as string | undefined}} />
    <Composition id="Yes" component={Yes} durationInFrames={Math.round(YES_SECONDS * 60)} fps={60} width={1080} height={1920} defaultProps={{audio: undefined as string | undefined}} />
    <Composition id="Negotiate" component={Negotiate} durationInFrames={Math.round(NZ_SECONDS * 60)} fps={60} width={1080} height={1920} defaultProps={{audio: undefined as string | undefined}} />
    <Composition id="Interrupt" component={Interrupt} durationInFrames={Math.round(EI_SECONDS * 60)} fps={60} width={1080} height={1920} defaultProps={{audio: undefined as string | undefined}} />
    <Composition id="FirstHour2" component={FirstHour2} durationInFrames={Math.round(FH_SECONDS * 60)} fps={60} width={1080} height={1920} defaultProps={{audio: undefined as string | undefined}} />
    <Composition id="GoodEnough" component={GoodEnough} durationInFrames={Math.round(GE_SECONDS * 60)} fps={60} width={1080} height={1920} defaultProps={{audio: undefined as string | undefined}} />
    <Composition id="ApprovalTrap3" component={Approval3} durationInFrames={Math.round(AP3_SECONDS * 60)} fps={60} width={1080} height={1920} defaultProps={{audio: undefined as string | undefined}} />
    <Composition id="ApprovalTrap2" component={Approval2} durationInFrames={Math.round(AP2_SECONDS * 60)} fps={60} width={1080} height={1920} defaultProps={{audio: undefined as string | undefined}} />
    <Composition id="HabitsDoc" component={HabitsDoc} durationInFrames={Math.round(HB_SECONDS * 60)} fps={60} width={3840} height={2160} defaultProps={{audio: undefined as string | undefined}} />
    <Composition id="HabitsDocRender" component={HabitsDoc} durationInFrames={Math.round(HB_SECONDS * 60)} fps={60} width={3840} height={2160} defaultProps={{audio: undefined as string | undefined}} />
    <Composition id="HabitsDocReview" component={HabitsDoc} durationInFrames={Math.round(HB_SECONDS * 60)} fps={60} width={1920} height={1080} defaultProps={{audio: undefined as string | undefined}} />
    <Composition id="AmbitionDocRender" component={AmbitionDoc} durationInFrames={Math.round(AMB_SECONDS * 60)} fps={60} width={3840} height={2160} defaultProps={{audio: undefined as string | undefined}} />
    <Composition id="AmbitionDocReview" component={AmbitionDoc} durationInFrames={Math.round(AMB_SECONDS * 60)} fps={60} width={1920} height={1080} defaultProps={{audio: undefined as string | undefined}} />
    <Composition id="HabitsThumb" component={HabitsThumb} durationInFrames={1} fps={30} width={1280} height={720} />
    <Composition id="HabitsThumb2" component={HabitsThumb2} durationInFrames={1} fps={30} width={1280} height={720} />
    <Composition id="RicherThumb" component={RicherThumb} durationInFrames={1} fps={30} width={1280} height={720} />
    <Composition id="BrandFilm1" component={BrandFilm1} durationInFrames={Math.round(BF1_SECONDS * 60)} fps={60} width={1080} height={1920} />
    <Composition id="BankDiary" component={Diary} durationInFrames={Math.round(DIARY_SECONDS * 60)} fps={60} width={1080} height={1920} defaultProps={{audio: undefined as string | undefined}} />
    <Composition id="HabitsReel1" component={HabitsReel1} durationInFrames={Math.round(REEL1_SECONDS * 60)} fps={60} width={1080} height={1920} defaultProps={{audio: undefined as string | undefined}} />
    <Composition id="PriceOfLooking" component={Looking} durationInFrames={Math.round(LOOKING_SECONDS * 60)} fps={60} width={1080} height={1920} defaultProps={{audio: undefined as string | undefined}} />
    <Composition id="PriceOfLookingV2" component={Looking2} durationInFrames={Math.round(LOOKING2_SECONDS * 60)} fps={60} width={1080} height={1920} defaultProps={{audio: undefined as string | undefined}} />
    <Composition id="RoutineExposing" component={Routine} durationInFrames={Math.round(ROUTINE_SECONDS * 60)} fps={60} width={1080} height={1920} defaultProps={{audio: undefined as string | undefined}} />
      <Composition id="SuccessUncomfortable" component={Deserve} durationInFrames={Math.round(DESERVE_SECONDS * 60)} fps={60} width={1080} height={1920} defaultProps={{audio: undefined as string | undefined}} />
      <Composition id="MondayMomentum" component={Monday} durationInFrames={Math.round(MONDAY_SECONDS * 60)} fps={60} width={1080} height={1920} defaultProps={{audio: undefined as string | undefined}} />
      <Composition id="MultitaskFlex" component={Multitask} durationInFrames={Math.round(MULTITASK_SECONDS * 60)} fps={60} width={1080} height={1920} defaultProps={{audio: undefined as string | undefined}} />
      <Composition id="AutomateOrdinary" component={Ordinary} durationInFrames={Math.round(ORDINARY_SECONDS * 60)} fps={60} width={1080} height={1920} defaultProps={{audio: undefined as string | undefined}} />
      <Composition id="FirstVersion" component={FirstVersion} durationInFrames={Math.round(FIRSTVER_SECONDS * 60)} fps={60} width={1080} height={1920} defaultProps={{audio: undefined as string | undefined}} />
      <Composition id="SelfPattern" component={SelfPattern} durationInFrames={Math.round(SELFPATTERN_SECONDS * 60)} fps={60} width={1080} height={1920} defaultProps={{audio: undefined as string | undefined}} />
    <Composition id="LuxFilm1" component={LuxFilm1} durationInFrames={Math.round(LUX1_SECONDS * LUX1_FPS)} fps={LUX1_FPS} width={1080} height={1920} defaultProps={{audio: undefined as string | undefined}} />
    <Composition id="AmbitionThumb" component={AmbitionThumb} durationInFrames={1} fps={30} width={1280} height={720} />
    <Composition id="RicherDocPreview" component={Doc} durationInFrames={Math.round(DOC_SECONDS * 30)} fps={30} width={1920} height={1080} defaultProps={{audio: undefined as string | undefined}} />
    <Composition id="Quiet2" component={Quiet2} durationInFrames={Q2_DURATION * 60} fps={60} width={1080} height={1920} />
    <Composition id="Quiet2Preview" component={Quiet2} durationInFrames={Q2_DURATION * 30} fps={30} width={1080} height={1920} defaultProps={{withAudio: false}} />
    <Composition id="Quiet" component={Quiet} durationInFrames={QW_DURATION * 60} fps={60} width={1080} height={1920} />
    <Composition id="QuietVO" component={Quiet} durationInFrames={QW_DURATION * 60} fps={60} width={1080} height={1920} defaultProps={{audio: 'quiet/final.wav'}} />
    <Composition id="QuietSilent" component={Quiet} durationInFrames={QW_DURATION * 60} fps={60} width={1080} height={1920} defaultProps={{withAudio: false}} />
    <Composition id="QuietPreview" component={Quiet} durationInFrames={QW_DURATION * 30} fps={30} width={1080} height={1920} defaultProps={{withAudio: false}} />
    <Composition id="PayFirst" component={PayFirst} durationInFrames={Math.round(PF_DURATION * 60)} fps={60} width={1920} height={1080} />
    <Composition id="PayFirstSilent" component={PayFirst} durationInFrames={Math.round(PF_DURATION * 60)} fps={60} width={1920} height={1080} defaultProps={{withAudio: false}} />
    <Composition id="PayFirstPreview" component={PayFirst} durationInFrames={Math.round(PF_DURATION * 30)} fps={30} width={1920} height={1080} defaultProps={{withAudio: false}} />
    <Composition id="Busy" component={Busy} durationInFrames={BZ_DURATION * 60} fps={60} width={1080} height={1920} />
    <Composition id="BusySilent" component={Busy} durationInFrames={BZ_DURATION * 60} fps={60} width={1080} height={1920} defaultProps={{withAudio: false}} />
    <Composition id="Tonight" component={Tonight} durationInFrames={TN_DURATION * 60} fps={60} width={1080} height={1920} />
    <Composition id="TonightSilent" component={Tonight} durationInFrames={TN_DURATION * 60} fps={60} width={1080} height={1920} defaultProps={{withAudio: false}} />
    <Composition id="Beginner" component={Beginner} durationInFrames={BG_DURATION * 60} fps={60} width={1080} height={1920} />
    <Composition id="BeginnerSilent" component={Beginner} durationInFrames={BG_DURATION * 60} fps={60} width={1080} height={1920} defaultProps={{withAudio: false}} />
    <Composition id="EnvTrainSilent" component={EnvTrain} durationInFrames={ET_DURATION * 60} fps={60} width={1080} height={1920} defaultProps={{withAudio: false}} />
    <Composition id="ComfortTax" component={ComfortTax} durationInFrames={CT_DURATION * 60} fps={60} width={1080} height={1920} />
    <Composition id="ComfortTaxSilent" component={ComfortTax} durationInFrames={CT_DURATION * 60} fps={60} width={1080} height={1920} defaultProps={{withAudio: false}} />
    <Composition id="FirstDollar" component={FirstDollar} durationInFrames={FD_DURATION * 60} fps={60} width={1080} height={1920} />
    <Composition id="FirstDollarSilent" component={FirstDollar} durationInFrames={FD_DURATION * 60} fps={60} width={1080} height={1920} defaultProps={{withAudio: false}} />
    <Composition id="HoursProblem" component={HoursProblem} durationInFrames={HOURS_DURATION} fps={30} width={1080} height={1920} />
    {/* Project 02 — native 120 fps master, plus a 30 fps review cut of the identical time-based timeline */}
    <Composition id="CompoundEffect" component={CompoundEffect} durationInFrames={70 * 120} fps={120} width={1080} height={1920} />
    <Composition id="CompoundEffectReview" component={CompoundEffect} durationInFrames={70 * 30} fps={30} width={1080} height={1920} defaultProps={{withAudio: false}} />
    {/* Project 03 — The Confidence Loop (native 120 fps) + 30 fps review cut */}
    <Composition id="ConfidenceLoop" component={ConfidenceLoop} durationInFrames={70 * 120} fps={120} width={1080} height={1920} />
    <Composition id="ConfidenceLoopReview" component={ConfidenceLoop} durationInFrames={70 * 30} fps={30} width={1080} height={1920} defaultProps={{withAudio: false}} />
    {/* Project 04 — The First-Hour Advantage (Morning Mastery), native 120 fps + 30 fps review cut */}
    <Composition id="FirstHour" component={FirstHour} durationInFrames={70 * 120} fps={120} width={1080} height={1920} />
    <Composition id="FirstHourReview" component={FirstHour} durationInFrames={70 * 30} fps={30} width={1080} height={1920} defaultProps={{withAudio: false}} />
    {/* Project 05 — The Hidden Cost of Switching (The Focus OS): real-time PBR 3D, native 120 fps + 30 fps review */}
    <Composition id="Switching" component={Switching} durationInFrames={70 * 120} fps={120} width={1080} height={1920} />
    <Composition id="SwitchingReview" component={Switching} durationInFrames={70 * 30} fps={30} width={1080} height={1920} defaultProps={{withAudio: false}} />
    {/* Brand — Tk♛ opening sting (master palette), portrait + landscape */}
    <Composition id="TkSting" component={TkSting} durationInFrames={Math.round(STING_DURATION * 60)} fps={60} width={1080} height={1920} />
    <Composition id="TkStingWide" component={TkSting} durationInFrames={Math.round(STING_DURATION * 60)} fps={60} width={1920} height={1080} />
    {/* Tk♛ identity stills: Seam symbol profile picture + banners */}
    <Composition id="ProfilePicture" component={Identity} durationInFrames={1} fps={30} width={2048} height={2048} defaultProps={{kind: 'profile' as const}} />
    <Composition id="BannerMaster" component={Identity} durationInFrames={1} fps={30} width={2560} height={1440} defaultProps={{kind: 'banner' as const}} />
    <Composition id="BannerXHeader" component={Identity} durationInFrames={1} fps={30} width={1500} height={500} defaultProps={{kind: 'banner-x' as const}} />
    {/* Identity v3 — lifestyle direction: profile + five banner concepts */}
    <Composition id="V3Profile" component={IdentityV3} durationInFrames={1} fps={30} width={2048} height={2048} defaultProps={{kind: 'profile' as const}} />
    <Composition id="V3Monolith" component={IdentityV3} durationInFrames={1} fps={30} width={2560} height={1440} defaultProps={{kind: 'c1-monolith' as const}} />
    <Composition id="V3Editorial" component={IdentityV3} durationInFrames={1} fps={30} width={2560} height={1440} defaultProps={{kind: 'c2-editorial' as const}} />
    <Composition id="V3Ascent" component={IdentityV3} durationInFrames={1} fps={30} width={2560} height={1440} defaultProps={{kind: 'c3-ascent' as const}} />
    <Composition id="V3Eclipse" component={IdentityV3} durationInFrames={1} fps={30} width={2560} height={1440} defaultProps={{kind: 'c4-eclipse' as const}} />
    <Composition id="EmblemProfile" component={EmblemProfile} durationInFrames={1} fps={30} width={2048} height={2048} />
    <Composition id="V3Banner" component={IdentityV3} durationInFrames={1} fps={30} width={2560} height={1440} defaultProps={{kind: 'banner' as const}} />
    <Composition id="V3Summit" component={IdentityV3} durationInFrames={1} fps={30} width={2560} height={1440} defaultProps={{kind: 'c5-summit' as const}} />
    {/* Cinematic Video 01 — The Invisible Ledger (Millionaire Mindset), 30 fps */}
    <Composition id="InvisibleLedger" component={Ledger} durationInFrames={70 * 30} fps={30} width={1080} height={1920} />
    <Composition id="InvisibleLedger120" component={Ledger} durationInFrames={70 * 120} fps={120} width={1080} height={1920} />
    <Composition id="InvisibleLedger60" component={Ledger} durationInFrames={70 * 60} fps={60} width={1080} height={1920} />
    <Composition id="InvisibleLedgerSilent" component={Ledger} durationInFrames={70 * 30} fps={30} width={1080} height={1920} defaultProps={{withAudio: false}} />
    {/* Documentary — The Psychology of Getting Rich: 1920×1080 design space, render with --scale=2 for 3840×2160; native 120 fps + 30 fps preview */}
    <Composition id="GettingRich" component={Documentary2} durationInFrames={Math.ceil(DOC2_DURATION * 120)} fps={120} width={1920} height={1080} />
    <Composition id="GettingRichThumb" component={Thumb2} durationInFrames={1} fps={30} width={1280} height={720} />
    <Composition id="GettingRichSheet" component={Documentary2} durationInFrames={Math.ceil(DOC2_DURATION * 1)} fps={1} width={1920} height={1080} defaultProps={{withAudio: false}} />
    <Composition id="GettingRichPreview" component={Documentary2} durationInFrames={Math.ceil(DOC2_DURATION * 30)} fps={30} width={1920} height={1080} defaultProps={{withAudio: false}} />
    {/* Video 05 — The Focus OS: native 120 fps + 30 fps preview */}
    <Composition id="FocusOS" component={FocusOS} durationInFrames={70 * 120} fps={120} width={1080} height={1920} />
    <Composition id="FocusOSPreview" component={FocusOS} durationInFrames={70 * 30} fps={30} width={1080} height={1920} defaultProps={{withAudio: false}} />
    {/* Video 04 — Win the First Hour (Morning Mastery): native 120 fps + 30 fps preview */}
    <Composition id="WinFirstHour" component={WinFirstHour} durationInFrames={70 * 120} fps={120} width={1080} height={1920} />
    <Composition id="WinFirstHourPreview" component={WinFirstHour} durationInFrames={70 * 30} fps={30} width={1080} height={1920} defaultProps={{withAudio: false}} />
    {/* Video 02 — The Compound Effect of Ordinary Days (Daily Habits & Routines): native 120 fps + 30 fps preview */}
    <Composition id="CompoundDays" component={Habits} durationInFrames={70 * 120} fps={120} width={1080} height={1920} />
    <Composition id="CompoundDaysPreview" component={Habits} durationInFrames={70 * 30} fps={30} width={1080} height={1920} defaultProps={{withAudio: false}} />
    {/* Video 03 — The Approval Trap (Confidence Accelerator): native 120 fps + 30 fps preview */}
    <Composition id="ApprovalTrap" component={Approval} durationInFrames={70 * 120} fps={120} width={1080} height={1920} />
    <Composition id="ApprovalTrapPreview" component={Approval} durationInFrames={70 * 30} fps={30} width={1080} height={1920} defaultProps={{withAudio: false}} />
    {/* Documentary — The Psychology of Wealth: 4K UHD, native 120 fps master + 720p/30 review cut of the identical timeline */}
    <Composition id="PsychologyOfWealth" component={Documentary} durationInFrames={Math.ceil(DOC_DURATION * 120)} fps={120} width={3840} height={2160} />
    <Composition id="PsychologyOfWealthReview" component={Documentary} durationInFrames={Math.ceil(DOC_DURATION * 30)} fps={30} width={1280} height={720} defaultProps={{withAudio: false}} />
    <Composition id="ThumbDiverge" component={Thumbnail} durationInFrames={1} fps={30} width={2560} height={1440} defaultProps={{variant: 'diverge' as const}} />
    <Composition id="ThumbFoundation" component={Thumbnail} durationInFrames={1} fps={30} width={2560} height={1440} defaultProps={{variant: 'foundation' as const}} />
    {/* Zero-Decision Living — THE COST OF OVERTHINKING: native 120 fps + 1 fps contact sheet */}
    <Composition id="ZeroDecision" component={ZeroDecision} durationInFrames={70 * 120} fps={120} width={1080} height={1920} />
    <Composition id="ZeroDecisionSheet" component={ZeroDecisionSheet} durationInFrames={1} fps={1} width={2376} height={2688} />
    {/* The Invisible Skill — KNOWING ISN'T DOING: native 120 fps + contact sheet */}
    <Composition id="KnowDo" component={KnowDo} durationInFrames={70 * 120} fps={120} width={1080} height={1920} />
    <Composition id="KnowDoSheet" component={KnowDoSheet} durationInFrames={1} fps={1} width={2376} height={2688} />
    {/* Self-Sabotage — THE PATTERN YOU KEEP REPEATING: native 120 fps + contact sheet */}
    <Composition id="Pattern" component={Pattern} durationInFrames={70 * 120} fps={120} width={1080} height={1920} />
    <Composition id="PatternSheet" component={PatternSheet} durationInFrames={1} fps={1} width={2376} height={2688} />
    {/* THE ARCHITECTURE OF SUCCESS (Daily Habits & Routines): native 120 fps master (render at scale 2 for 4K), 30 fps reference, QC sheets */}
    <Composition id="BeliefDoc" component={Documentary4} durationInFrames={Math.ceil(DOC4_DURATION * 120)} fps={120} width={1920} height={1080} defaultProps={{withAudio: false}} />
    <Composition id="BeliefPreview" component={Documentary4} durationInFrames={Math.ceil(DOC4_DURATION * 30)} fps={30} width={1920} height={1080} defaultProps={{withAudio: false}} />
    <Composition id="BeliefSheet" component={Sheet4} durationInFrames={1} fps={1} width={1920} height={1728} defaultProps={{from: 0}} />
    <Composition id="BeliefThumb" component={Thumb4} durationInFrames={1} fps={30} width={1280} height={720} />
    <Composition id="DailyHabits" component={Documentary3} durationInFrames={Math.ceil(DOC3_DURATION * 120)} fps={120} width={1920} height={1080} defaultProps={{withAudio: false}} />
    <Composition id="DailyHabits60" component={Documentary3} durationInFrames={Math.ceil(DOC3_DURATION * 60)} fps={60} width={1920} height={1080} defaultProps={{withAudio: false}} />
    <Composition id="DailyHabitsPreview" component={Documentary3} durationInFrames={Math.ceil(DOC3_DURATION * 30)} fps={30} width={1920} height={1080} defaultProps={{withAudio: false}} />
    <Composition id="DailyHabitsThumb" component={Thumb3} durationInFrames={1} fps={30} width={1280} height={720} />
    <Composition id="DailyHabitsSheet" component={Sheet3} durationInFrames={1} fps={1} width={2400} height={1485} defaultProps={{from: 0}} />
  </>
);
