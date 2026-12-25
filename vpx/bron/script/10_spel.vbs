' ============================== begin en einde ==============================
Sub Tafel_Init
  Dim i
  toestand = T_WACHT : spelers = 0 : sp = 1 : balNr = 0 : fysiekSlot = 0 : ballenVrij = 0 : spelTeller = 0
  For i = 1 To 4 : score(i) = 0 : Next
  kast = Not Tafel.ShowDT
  LeesProef
  LaadLetters : LaadKleuren
  MaakLampen
  LeesRecords
  LeesOpties
  StartB2S
  StartFlex
  ZetKast
  MaakBalLeeg
  WachtStand
End Sub

Sub Tafel_Exit
  StopFlex
  StopB2S
End Sub

' Menu van Visual Pinball (F12)
Sub Tafel_OptionEvent(ByVal eventId)
  LeesOpties
  If eventId = 1 Or eventId = 2 Then ZetKast
End Sub
Sub LeesOpties
  On Error Resume Next
  BallenPerSpel = 3 + 2 * Tafel.Option("Ballen per spel", 0, 1, 1, 0, 0, Array("3 ballen", "5 ballen"))
  GeluidSterk = Tafel.Option("Geluid van de tafel", 0, 1, 0.05, 0.9, 1)
  MuziekSterk = Tafel.Option("Muziek", 0, 1, 0.05, 0.6, 1)
  FlexAan = Tafel.Option("Extra scherm (FlexDMD)", 0, 1, 1, 1, 0, Array("Uit", "Aan"))
  On Error Goto 0
  If BallenPerSpel < 3 Then BallenPerSpel = 3
End Sub

' Kopkast alleen in bureaustand, klein scherm op het schort alleen in kaststand
Sub ZetKast
  Dim o
  For Each o In Array(Kop, KopGlas, KopPaneel, Greep, RailLinks, RailRechts) : o.Visible = Not kast : Next
  Scherm.DMDWidth = 128 : Scherm.DMDHeight = 32 : ScherLoos.DMDWidth = 128 : ScherLoos.DMDHeight = 32
  Scherm.IntensityScale = 3 : ScherLoos.IntensityScale = 3
  Scherm.Visible = Not kast : ScherLoos.Visible = kast : ScherPlaat.Visible = kast
End Sub

' ---------- wachtstand ----------
Sub WachtStand
  toestand = T_WACHT : brand = 0 : multi = 0
  FlippersUit
  Muziek ""
  ZetGI 1, RGB(255, 160, 80)
  B2SStand "wacht"
End Sub

' ---------- startknop ----------
Sub StartKnop
  If toestand = T_WACHT Then
    NieuwSpel
  ElseIf toestand = T_SPEL And balNr = 1 And spelers < MaxSpelers And Not gekanteld Then
    spelers = spelers + 1
    score(spelers) = 0 : extra(spelers) = 0
    MaakSpeler spelers
    Fx "fx_erbij", 0.8
    Toon "SPELER " & spelers, "DOET MEE", "helm", 1400, 1
    ScoreNaarB2S
  End If
End Sub

Sub NieuwSpel
  Dim i
  Vergeet ""
  spelers = 1 : balNr = 1 : sp = 1 : toestand = T_SPEL : spelTeller = spelTeller + 1
  For i = 1 To 4 : score(i) = 0 : extra(i) = 0 : MaakSpeler i : Next
  WisToon
  SlotenGelijk 0
  Fx "fx_start", 0.9
  B2SStand "spel"
  ScoreNaarB2S
  Straks 900, "NieuweBal", 1
  Toon "SPELER 1", "MAAK JE KLAAR", "helm", 1500, 1
  LichtShow 1, 900
  Log_ "SPEL " & spelTeller & " begint"
End Sub

Sub MaakSpeler(p)
  Dim i
  pTank(p) = 0 : pVolgende(p) = 1 : pNood(p) = True : pSlot(p) = 0 : pRonde(p) = 0 : pExtraBrand(p) = False : pExtraPunten(p) = False : pGeblust(p) = 0
  For i = 1 To 5 : pLetter(p, i) = False : pKlaar(p, i) = False : Next
End Sub

Sub MaakBalLeeg
  Dim i
  hitte = 0 : bonusX = 1 : brandKlaar = True : brand = 0 : multi = 0 : keer = 1 : superKlaar = False : infernoTijd = 0
  stVlam = 0 : stRamp = 0 : stBump = 0 : comboTot = 0 : comboN = 0 : comboLaatst = 0 : superSkillTot = 0 : skillStart = 0
  overslaan = 7 : noodNa = 0 : bankTerug = 0 : geredTot = 0 : haardVol = False : kelderVol = 0
  For i = 1 To 5 : vlam(i) = 0 : brandRaak(i) = False : Next
  For i = 1 To 4 : baan(i) = False : Next
  skillBaan = Kies(4)
  gekanteld = False : tiltMeter = 0 : tiltWaarschuwing = 0 : tiltRust = 0
  afgeschoten = False : balBegonnen = False : reddingTot = 0 : reddingSoort = 1
  teSchieten = 0 : autoNodig = 0
End Sub

' ---------- een bal begint ----------
Sub NieuweBal(n)
  MaakBalLeeg
  toestand = T_SPEL
  SlotenGelijk pSlot(sp)
  BankOmhoog 0
  PoortBoven.Open = False
  KnoppenAan True
  ZetGI 1, RGB(255, 160, 80)
  Muziek "muz_rust"
  teSchieten = 1
  If spelers > 1 Then Toon "SPELER " & sp, "BAL " & balNr, "helm", 1600, 1
  ScoreNaarB2S
  Log_ "BAL " & balNr & " speler " & sp
End Sub

' ---------- de afvoer ----------
Sub Gat_Hit
  If proefStand = 2 Then ProefGat : Exit Sub
  Gat.DestroyBall
  If proefStand = 1 Then RobotWeg
  RolStop
  Klank "afvoer", 0.7, 444, 2060
  ballenVrij = ballenVrij - 1
  laatsteTeken = GameTime
  If toestand <> T_SPEL Then Exit Sub
  If gekanteld Then
    If ballenVrij <= 0 And teSchieten = 0 Then Straks 900, "BalKlaar", 0
    Exit Sub
  End If
  ' Balredding
  If Not afgeschoten Or GameTime < reddingTot + 1500 And reddingTot > 0 Then
    teSchieten = teSchieten + 1 : autoNodig = autoNodig + 1
    If multi = 0 Then
      reddingTot = 0
      Toon "BAL GERED", "SPEEL DOOR", "helm", 1500, 2
      Fx "stem_gered", 0.9
      Log_ "gered"
    End If
    Exit Sub
  End If
  If ballenVrij + teSchieten <= 1 And multi > 0 And multi <> 3 And ballenVrij + teSchieten > 0 Then MultiKlaar
  If ballenVrij <= 0 And teSchieten = 0 Then
    If multi > 0 Then MultiKlaar
    Straks 300, "BalKlaar", 0
  End If
End Sub

Sub BalKlaar(n)
  Dim i
  If toestand <> T_SPEL Or ballenVrij > 0 Or teSchieten > 0 Then Exit Sub
  toestand = T_BONUS
  KnoppenAan False
  FlippersUit
  Muziek ""
  brand = 0 : multi = 0
  For i = 1 To 5 : vlam(i) = 0 : Next
  If gekanteld Then
    Straks 1200, "VolgendeBal", 0
  Else
    Fx "fx_afvoer", 0.8
    bonusStap = 0
    Straks 700, "BonusTellen", 0
  End If
End Sub

Dim bonusStap, bonusSom
Sub BonusTellen(n)
  Dim t
  t = 750 : If linksIn And rechtsIn Then t = 180
  Select Case bonusStap
    Case 0 : bonusSom = CDbl(stVlam) * 50000 : Toon stVlam & " X VUUR UIT", Punt(bonusSom), "druppel", 1500, 5
    Case 1 : bonusSom = bonusSom + CDbl(stRamp) * 25000 : Toon stRamp & " X RAMP", Punt(bonusSom), "wagen", 1500, 5
    Case 2 : bonusSom = bonusSom + CDbl(stBump) * 5000 : Toon stBump & " X HITTE", Punt(bonusSom), "geest", 1500, 5
    Case 3 : bonusSom = bonusSom * bonusX : Toon "BONUS " & bonusX & "X", Punt(bonusSom), "", 2000, 5
    Case 4
      If bonusSom > 0 Then Punten bonusSom
      Fx "fx_bonus", 0.8
      Straks 1100, "VolgendeBal", 0
      Exit Sub
  End Select
  Fx "fx_tel", 0.7
  bonusStap = bonusStap + 1
  Straks t, "BonusTellen", 0
End Sub

Sub VolgendeBal(n)
  WisToon
  If extra(sp) > 0 Then
    extra(sp) = extra(sp) - 1
    Toon "EXTRA BAL", "SPEEL DOOR", "bal", 1800, 3
    Fx "stem_extra", 0.9
    Straks 900, "NieuweBal", 0
    Exit Sub
  End If
  sp = sp + 1
  If sp > spelers Then sp = 1 : balNr = balNr + 1
  If balNr > BallenPerSpel Then
    sp = spelers
    SpelKlaar
  Else
    Straks 400, "NieuweBal", 0
  End If
End Sub

Sub SpelKlaar
  Dim i
  toestand = T_EIND
  For i = 1 To spelers : Log_ "EIND speler " & i & " " & Punt(score(i)) : Next
  SlotenGelijk 0
  BankOmhoog 0
  B2SStand "klaar"
  Fx "fx_eind", 0.9
  Toon "SPEL KLAAR", Punt(score(1)), "hal", 2600, 9
  naamSpeler = 0
  Straks 2700, "VolgendeNaam", 0
End Sub

' ---------- match: laatste twee cijfers ----------
Dim lotGetal, lotStap
Sub Loten(n)
  If lotStap < 12 Then
    lotStap = lotStap + 1
    Toon "LOTERIJ", Right("0" & (Int(Rnd * 10) * 10), 2), "bal", 400, 9
    Fx "fx_tel", 0.5
    Straks 90 + lotStap * 14, "Loten", 0
    Exit Sub
  End If
  Dim i, raak : raak = False
  lotGetal = Int(Rnd * 10) * 10
  For i = 1 To spelers
    If score(i) - Int(score(i) / 100) * 100 = lotGetal Then raak = True
  Next
  If raak Then
    Toon "RAAK " & Right("0" & lotGetal, 2), "RONDJE VAN DE ZAAK", "bal", 3000, 9 : Klop : Fx "fx_extra", 0.9
  Else
    Toon "LOTERIJ", Right("0" & lotGetal, 2), "bal", 1800, 9
  End If
  Straks 3000, "NaarWacht", 0
End Sub
Sub NaarWacht(n) : WachtStand : End Sub

' ============================== ballen in de baan ==============================
Sub MaakBal
  Afschieter.Enabled = True
  Afschieter.CreateSizedBallWithMass BalMaat / 2, 1
  Afschieter.Kick 180, 2
  Afschieter.Enabled = False
  ballenVrij = ballenVrij + 1
  Klank "balin", 0.7, 902, 1900
End Sub
Function BaanBal
  Dim b : Set BaanBal = Nothing
  For Each b In GetBalls
    If b.X > 874 And b.Y > 1700 Then Set BaanBal = b
  Next
End Function
' Loopt om de 50 ms: zet ballen klaar en schiet ze zo nodig vanzelf af
Sub BaanWacht
  Dim b
  If teSchieten = 0 And autoNodig = 0 Then Exit Sub
  If GameTime < autoRust Then Exit Sub
  Set b = BaanBal
  If b Is Nothing Then
    If teSchieten > 0 Then teSchieten = teSchieten - 1 : MaakBal : autoRust = GameTime + 700
  ElseIf autoNodig > 0 And b.Y > 1960 And Abs(b.VelY) < 1.5 Then
    autoNodig = autoNodig - 1
    b.VelY = -(50 + Rnd * 7)
    Klank "schiet", 0.9, 902, 2050
    autoRust = GameTime + 900
  End If
End Sub

Sub swBaanUit_Hit
  Teken
  If ActiveBall.VelY > 0 Then Exit Sub
  If Not afgeschoten Then
    afgeschoten = True : balBegonnen = True
    reddingTot = GameTime + 12000
    skillStart = GameTime
    If linksIn Then ' super skill shot: het klepje gaat open, de bal komt buitenom terug
      PoortBoven.Open = True : skillBaan = 0 : superSkillTot = GameTime + 14000
      Toon "SUPER SKILL", "RAAK DE SLANG", "kraan", 1800, 3
    End If
  End If
End Sub
Sub swBaan_Hit : Teken : End Sub

' ============================== kantelen ==============================
Sub Duw(richting, kracht)
  Nudge richting, kracht
  Klank "duw", 0.5, 444, 1900
  If toestand = T_SPEL And Not gekanteld Then
    tiltMeter = tiltMeter + 3.4
    If tiltMeter > 9 Then KantelWaarschuwing
  End If
End Sub
Sub KantelWaarschuwing
  If toestand <> T_SPEL Or gekanteld Or GameTime < tiltRust Then Exit Sub
  tiltRust = GameTime + 900 : tiltMeter = 0
  tiltWaarschuwing = tiltWaarschuwing + 1
  If tiltWaarschuwing > 2 Then
    Kantel
  Else
    Toon "PAS OP", tiltWaarschuwing & " VAN 2", "bijl", 1300, 8
    Fx "fx_pasop", 1
  End If
End Sub
Sub Kantel
  gekanteld = True
  Toon "TILT", "GEEN BONUS", "bijl", 5000, 9
  Fx "fx_tilt", 1
  Muziek ""
  FlippersUit
  KnoppenAan False
  ZetGI 0, 0
  B2SData 60, 1
  brand = 0 : multi = 0 : teSchieten = 0 : autoNodig = 0
  Dim i : For i = 1 To 5 : vlam(i) = 0 : Next
  Log_ "TILT"
  If ballenVrij <= 0 Then Straks 900, "BalKlaar", 0
End Sub
' Bumpers en slingshots aan of uit
Sub KnoppenAan(aan)
  Dim b
  For Each b In Array(Bumper1, Bumper2, Bumper3)
    If aan Then b.Threshold = 1 Else b.Threshold = 100
  Next
  SlingL.Disabled = Not aan : SlingR.Disabled = Not aan
End Sub
