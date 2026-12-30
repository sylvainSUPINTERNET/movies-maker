import { Mutuelle, MutuelleShort, MutuelleThumb, MutuelleThumbTiktok, MUTUELLE_DURATION } from "./Mutuelle/Mutuelle";
import { OrysIntro, ORYS_DURATION } from "./Orys/Orys";
import { OrysPlate } from "./Orys/Plate";
import { Desherence, DesherenceShort, DesherenceThumb, DESHERENCE_DURATION } from "./Desherence/Desherence";
import { EnPanne, EnPanneShort, EnPanneThumb, ENPANNE_DURATION } from "./EnPanne/EnPanne";
import { Cancer, CancerShort, CancerThumb, CANCER_VIDEO_DURATION } from "./Cancer/Cancer";
import { TabacThumb } from "./Tabac/Thumb";
import { Identite, IdentiteShort, IDENTITE_DURATION } from "./Identite/Identite";
import { IdentiteThumb, IdentiteThumb2, IdentiteThumb3, IdentiteThumb4, IdentiteThumb5 } from "./Identite/Thumb";
import { IdentiteFlowShort, IDENTITE_FLOW_DURATION } from "./IdentiteFlow/IdentiteFlow";
import { IdentiteTripShort, IDENTITE_TRIP_DURATION } from "./IdentiteTrip/IdentiteTrip";
import { Macron, MacronShort, MACRON_DURATION } from "./Macron/Macron";
import { MacronThumb } from "./Macron/Thumb";
import { Tabac, TabacShort, TABAC_DURATION } from "./Tabac/Tabac";
import { Malus, MalusShort, MalusThumb, MALUS_DURATION } from "./Malus/Malus";
import { FichePaie, FichePaieShort, FichePaieThumb, FICHEPAIE_DURATION } from "./FichePaie/FichePaie";
import { Emeutes, EmeutesShort, EmeutesThumb, EmeutesThumb2, EMEUTES_DURATION } from "./Emeutes/Emeutes";
import { Champions, ChampionsShort, ChampionsThumb, ChampionsThumb2, CHAMPIONS_DURATION } from "./Champions/Champions";
import { Janvier, JanvierShort, JanvierThumb, JanvierThumbTiktok, JANVIER_DURATION } from "./Janvier/Janvier";
import { TaDette, TaDetteShort, TaDetteThumb, TADETTE_DURATION } from "./TaDette/TaDette";
import { Miel92Short, Miel92Thumb, MIEL92_DURATION } from "./Miel92/Miel92";
import { ManukaShort, ManukaThumb, MANUKA_DURATION } from "./Manuka/Manuka";
import { Banque, BanqueShort, BanqueThumb, BANQUE_DURATION } from "./Banque/Banque";
import { TicketResto, TicketRestoShort, TicketRestoThumb, TICKET_RESTO_DURATION } from "./TicketResto/TicketResto";
import { Salaire, SalaireShort, SalaireThumb, SALAIRE_DURATION } from "./Salaire/Salaire";
import { LivretA, LivretAShort, LivretAThumb, LIVRET_A_DURATION } from "./LivretA/LivretA";
import { Retraites, RetraitesShort, RetraitesThumb, RETRAITES_DURATION } from "./Retraites/Retraites";
import { AssuranceVie, ASSURANCE_VIE_DURATION, AssuranceVieShort, AssuranceVieThumb } from "./AssuranceVie/AssuranceVie";
import { FrenchDreamShort, FRENCH_DREAM_DURATION } from "./Doomer/FrenchDream";
import { DoomerShort, DOOMER_DURATION } from "./Doomer/Doomer";
import { Composition } from "remotion";
import { Carburant, CARBURANT_DURATION, CarburantShort } from "./Carburant/Carburant";
import { Logement, LOGEMENT_DURATION, LogementShort } from "./Logement/Logement";
import { Italie, ITALIE_DURATION, ItalieShort } from "./Italie/Italie";
import { Grece, GRECE_DURATION, GreceShort } from "./Grece/Grece";
import { Dette, DETTE_DURATION, DetteShort } from "./Dette/Dette";
import { MyComposition } from "./Composition";
import { FlatDemo } from "./FlatDemo/FlatDemo";
import { Clientelisme } from "./Clientelisme/Clientelisme";
import { Decroissance, DECROISSANCE_DURATION, DecroissanceShort } from "./Decroissance/Decroissance";
import { QuatreCadrans, QUATRE_CADRANS_DURATION } from "./QuatreCadrans/QuatreCadrans";
import { Recession, RECESSION_DURATION, RecessionShort } from "./Recession/Recession";
import { ReactKnafo, REACT_KNAFO_DURATION } from "./ReactKnafo/ReactKnafo";
import { ReactShow } from "./ReactShow/ReactShow";
import { calculateReactShowMetadata } from "./ReactShow/episode";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <MyComposition />
      <Composition
        id="ReactShow"
        component={ReactShow}
        durationInFrames={300}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{ episode: "demo-knafo" }}
        calculateMetadata={calculateReactShowMetadata}
      />
      <Composition
        id="ReactKnafo"
        component={ReactKnafo}
        durationInFrames={REACT_KNAFO_DURATION}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="FlatDemo"
        component={FlatDemo}
        durationInFrames={450}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="Clientelisme"
        component={Clientelisme}
        durationInFrames={900}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="Decroissance"
        component={Decroissance}
        durationInFrames={DECROISSANCE_DURATION}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="QuatreCadrans"
        component={QuatreCadrans}
        durationInFrames={QUATRE_CADRANS_DURATION}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="Recession"
        component={Recession}
        durationInFrames={RECESSION_DURATION}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="DecroissanceShort"
        component={DecroissanceShort}
        durationInFrames={DECROISSANCE_DURATION}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="RecessionShort"
        component={RecessionShort}
        durationInFrames={RECESSION_DURATION}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="DetteShort"
        component={DetteShort}
        durationInFrames={DETTE_DURATION}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="Dette"
        component={Dette}
        durationInFrames={DETTE_DURATION}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="CarburantShort"
        component={CarburantShort}
        durationInFrames={CARBURANT_DURATION}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="Carburant"
        component={Carburant}
        durationInFrames={CARBURANT_DURATION}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="LogementShort"
        component={LogementShort}
        durationInFrames={LOGEMENT_DURATION}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="Logement"
        component={Logement}
        durationInFrames={LOGEMENT_DURATION}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="ItalieShort"
        component={ItalieShort}
        durationInFrames={ITALIE_DURATION}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="Italie"
        component={Italie}
        durationInFrames={ITALIE_DURATION}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="GreceShort"
        component={GreceShort}
        durationInFrames={GRECE_DURATION}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="Grece"
        component={Grece}
        durationInFrames={GRECE_DURATION}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="DoomerShort"
        component={DoomerShort}
        durationInFrames={DOOMER_DURATION}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="FrenchDreamShort"
        component={FrenchDreamShort}
        durationInFrames={FRENCH_DREAM_DURATION}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="AssuranceVieShort"
        component={AssuranceVieShort}
        durationInFrames={ASSURANCE_VIE_DURATION}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="AssuranceVie"
        component={AssuranceVie}
        durationInFrames={ASSURANCE_VIE_DURATION}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition id="RetraitesShort" component={RetraitesShort} durationInFrames={RETRAITES_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="Retraites" component={Retraites} durationInFrames={RETRAITES_DURATION} fps={30} width={1920} height={1080} />
      <Composition id="RetraitesThumb" component={RetraitesThumb} durationInFrames={1} fps={30} width={1080} height={1920} />
      <Composition id="LivretAShort" component={LivretAShort} durationInFrames={LIVRET_A_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="LivretA" component={LivretA} durationInFrames={LIVRET_A_DURATION} fps={30} width={1920} height={1080} />
      <Composition id="LivretAThumb" component={LivretAThumb} durationInFrames={1} fps={30} width={1080} height={1920} />
      <Composition id="SalaireShort" component={SalaireShort} durationInFrames={SALAIRE_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="Salaire" component={Salaire} durationInFrames={SALAIRE_DURATION} fps={30} width={1920} height={1080} />
      <Composition id="SalaireThumb" component={SalaireThumb} durationInFrames={1} fps={30} width={1080} height={1920} />
      <Composition id="TicketRestoShort" component={TicketRestoShort} durationInFrames={TICKET_RESTO_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="TicketResto" component={TicketResto} durationInFrames={TICKET_RESTO_DURATION} fps={30} width={1920} height={1080} />
      <Composition id="TicketRestoThumb" component={TicketRestoThumb} durationInFrames={1} fps={30} width={1080} height={1920} />
      <Composition id="BanqueShort" component={BanqueShort} durationInFrames={BANQUE_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="Banque" component={Banque} durationInFrames={BANQUE_DURATION} fps={30} width={1920} height={1080} />
      <Composition id="BanqueThumb" component={BanqueThumb} durationInFrames={1} fps={30} width={1080} height={1920} />
      <Composition id="EnPanneShort" component={EnPanneShort} durationInFrames={ENPANNE_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="CancerShort" component={CancerShort} durationInFrames={CANCER_VIDEO_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="JanvierShort" component={JanvierShort} durationInFrames={JANVIER_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="TaDetteShort" component={TaDetteShort} durationInFrames={TADETTE_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="EnPanne" component={EnPanne} durationInFrames={ENPANNE_DURATION} fps={30} width={1920} height={1080} />
      <Composition id="Cancer" component={Cancer} durationInFrames={CANCER_VIDEO_DURATION} fps={30} width={1920} height={1080} />
      <Composition id="Janvier" component={Janvier} durationInFrames={JANVIER_DURATION} fps={30} width={1920} height={1080} />
      <Composition id="TaDette" component={TaDette} durationInFrames={TADETTE_DURATION} fps={30} width={1920} height={1080} />
      <Composition id="EnPanneThumb" component={EnPanneThumb} durationInFrames={1} fps={30} width={1080} height={1920} />
      <Composition id="CancerThumb" component={CancerThumb} durationInFrames={1} fps={30} width={1080} height={1920} />
      <Composition id="JanvierThumb" component={JanvierThumb} durationInFrames={1} fps={30} width={1080} height={1920} />
      <Composition id="AssuranceVieThumb" component={AssuranceVieThumb} durationInFrames={1} fps={30} width={1080} height={1920} />
      <Composition id="MacronShort" component={MacronShort} durationInFrames={MACRON_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="Macron" component={Macron} durationInFrames={MACRON_DURATION} fps={30} width={1920} height={1080} />
      <Composition id="MacronThumb" component={MacronThumb} durationInFrames={1} fps={30} width={1080} height={1920} />
      <Composition id="IdentiteShort" component={IdentiteShort} durationInFrames={IDENTITE_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="Identite" component={Identite} durationInFrames={IDENTITE_DURATION} fps={30} width={1920} height={1080} />
      <Composition id="IdentiteTripShort" component={IdentiteTripShort} durationInFrames={IDENTITE_TRIP_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="IdentiteFlowShort" component={IdentiteFlowShort} durationInFrames={IDENTITE_FLOW_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="IdentiteThumb5" component={IdentiteThumb5} durationInFrames={1} fps={30} width={1080} height={1920} />
      <Composition id="IdentiteThumb4" component={IdentiteThumb4} durationInFrames={1} fps={30} width={1080} height={1920} />
      <Composition id="IdentiteThumb2" component={IdentiteThumb2} durationInFrames={1} fps={30} width={1080} height={1920} />
      <Composition id="IdentiteThumb3" component={IdentiteThumb3} durationInFrames={1} fps={30} width={1080} height={1920} />
      <Composition id="IdentiteThumb" component={IdentiteThumb} durationInFrames={1} fps={30} width={1080} height={1920} />
      <Composition id="TabacShort" component={TabacShort} durationInFrames={TABAC_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="Tabac" component={Tabac} durationInFrames={TABAC_DURATION} fps={30} width={1920} height={1080} />
      <Composition id="TabacThumb" component={TabacThumb} durationInFrames={1} fps={30} width={1080} height={1920} />
      <Composition id="MalusShort" component={MalusShort} durationInFrames={MALUS_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="Malus" component={Malus} durationInFrames={MALUS_DURATION} fps={30} width={1920} height={1080} />
      <Composition id="MalusThumb" component={MalusThumb} durationInFrames={1} fps={30} width={1080} height={1920} />
      <Composition id="FichePaieShort" component={FichePaieShort} durationInFrames={FICHEPAIE_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="FichePaie" component={FichePaie} durationInFrames={FICHEPAIE_DURATION} fps={30} width={1920} height={1080} />
      <Composition id="FichePaieThumb" component={FichePaieThumb} durationInFrames={1} fps={30} width={1080} height={1920} />
      <Composition id="EmeutesShort" component={EmeutesShort} durationInFrames={EMEUTES_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="Emeutes" component={Emeutes} durationInFrames={EMEUTES_DURATION} fps={30} width={1920} height={1080} />
      <Composition id="EmeutesThumb" component={EmeutesThumb} durationInFrames={1} fps={30} width={1080} height={1920} />
      <Composition id="EmeutesThumb2" component={EmeutesThumb2} durationInFrames={1} fps={30} width={1080} height={1920} />
      <Composition id="ChampionsShort" component={ChampionsShort} durationInFrames={CHAMPIONS_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="Champions" component={Champions} durationInFrames={CHAMPIONS_DURATION} fps={30} width={1920} height={1080} />
      <Composition id="ChampionsThumb" component={ChampionsThumb} durationInFrames={1} fps={30} width={1080} height={1920} />
      <Composition id="ChampionsThumb2" component={ChampionsThumb2} durationInFrames={1} fps={30} width={1080} height={1920} />
      <Composition id="JanvierThumbTiktok" component={JanvierThumbTiktok} durationInFrames={1} fps={30} width={1080} height={1920} />
      <Composition id="TaDetteThumb" component={TaDetteThumb} durationInFrames={1} fps={30} width={1080} height={1920} />
      <Composition id="Miel92Short" component={Miel92Short} durationInFrames={MIEL92_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="Miel92Thumb" component={Miel92Thumb} durationInFrames={1} fps={30} width={1080} height={1920} />
      <Composition id="ManukaShort" component={ManukaShort} durationInFrames={MANUKA_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="ManukaThumb" component={ManukaThumb} durationInFrames={1} fps={30} width={1080} height={1920} />
      <Composition id="DesherenceShort" component={DesherenceShort} durationInFrames={DESHERENCE_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="Desherence" component={Desherence} durationInFrames={DESHERENCE_DURATION} fps={30} width={1920} height={1080} />
      <Composition id="DesherenceThumb" component={DesherenceThumb} durationInFrames={1} fps={30} width={1080} height={1920} />
      <Composition id="OrysPlate" component={OrysPlate} durationInFrames={1} fps={24} width={3840} height={2160} defaultProps={{ x: 0, y: 0, w: 4480, rough: 0 }} />
      <Composition id="OrysIntro" component={OrysIntro} durationInFrames={ORYS_DURATION} fps={24} width={1920} height={1080} />
      <Composition id="MutuelleShort" component={MutuelleShort} durationInFrames={MUTUELLE_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="Mutuelle" component={Mutuelle} durationInFrames={MUTUELLE_DURATION} fps={30} width={1920} height={1080} />
      <Composition id="MutuelleThumb" component={MutuelleThumb} durationInFrames={1} fps={30} width={1080} height={1920} />
      <Composition id="MutuelleThumbTiktok" component={MutuelleThumbTiktok} durationInFrames={1} fps={30} width={1080} height={1920} />
    </>
  );
};
