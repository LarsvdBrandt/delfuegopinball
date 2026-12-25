' ============================== punten ==============================
Sub Punten(n)
  If toestand = T_WACHT Or gekanteld Then Exit Sub
  score(sp) = score(sp) + CDbl(n)
  scoreNieuw = True
  If Not pExtraPunten(sp) And score(sp) >= 30000000 And toestand = T_SPEL Then
    pExtraPunten(sp) = True : ExtraBal
  End If
End Sub
Sub ExtraBal
  extra(sp) = extra(sp) + 1
  Toon "EXTRA BAL", "", "bal", 1800, 6
  Fx "fx_extra", 1 : Klop
  LichtShow 3, 1200
  Log_ "extra bal"
End Sub

Function Trap : Trap = Klem(Int(hitte), 0, 5) : End Function   ' hittestand 0 tot 5
Function AllesUit
  Dim i : AllesUit = True
  For i = 1 To 5 : If vlam(i) > 0 Then AllesUit = False
  Next
End Function
Function AllesGeblust
  Dim i : AllesGeblust = True
  For i = 1 To 5 : If Not pKlaar(sp, i) Then AllesGeblust = False
  Next
End Function
Sub ZetVlam(n)
  Dim i : For i = 1 To 5 : vlam(i) = n : Next
End Sub

' ============================== de vijf hoofdschoten ==============================
Sub Schot(i)
  Dim ramp, brandde, p
  If gekanteld Or toestand <> T_SPEL Then Exit Sub
  ramp = (i = 2 Or i = 4)
  If superSkillTot > GameTime And i = 2 Then
    Punten 2500000 : superSkillTot = 0 : PoortBoven.Open = False
    Toon "SUPER SKILL", "2.500.000", "kraan", 2000, 6 : Fx "fx_skill", 1 : LichtShow 3, 1200 : Log_ "super skill"
  End If
  If ramp Then Helling i
  p = 100000 : If ramp Then p = 150000
  Punten Int(p * (1 + 0.2 * Trap) / 1000) * 1000
  brandde = vlam(i) > 0
  If brandde Then
    vlam(i) = vlam(i) - 1
    If multi = 1 Then
      Jackpot 1000000 * keer
    Else
      Fx "fx_sis", 0.8
      If multi = 3 Then Punten 1000000 Else Punten 100000
      Flits flWater, 300
    End If
    If vlam(i) = 0 Then
      stVlam = stVlam + 1
      If multi <> 1 Then
        Punten 150000
        If brand <> 5 Then Toon "VUUR UIT", SchotTekst(i), "druppel", 900, 1
      End If
    End If
  End If
  If multi = 2 And ramp Then Jackpot 1000000 * keer
  If multi = 1 And Not superKlaar Then
    If AllesUit Then superKlaar = True : Toon "SUPERJACKPOT", "VUURHAARD", "geest", 2200, 5 : Fx "fx_alarm", 0.9
  End If
  If multi = 3 Then
    If AllesUit Then Gered : Exit Sub
  End If
  If brand > 0 Then BrandVerder i
End Sub
Function SchotTekst(i) : SchotTekst = Pak(Array("", "LADDERWAGEN", "SLANG", "VUURHAARD", "HYDRANT", "SIRENE"), i) : End Function

Sub Helling(i)
  Dim w
  stRamp = stRamp + 1
  Water 20
  If comboTot > GameTime Then
    comboN = comboN + 1
    w = 250000 + 250000 * Klem(comboN, 1, 9)
    Punten w
    Toon "COMBO " & (comboN + 1), Punt(w), "wagen", 1300, 2 : Fx "fx_combo", 0.9
  Else
    comboN = 0
  End If
  comboTot = GameTime + 4000 : comboLaatst = i
End Sub

Sub Water(n)
  If pTank(sp) >= 100 Or multi = 1 Then Exit Sub
  pTank(sp) = pTank(sp) + n
  If n > 1 Then Fx "fx_water", 0.6
  If pTank(sp) >= 100 Then
    pTank(sp) = 100
    Toon "TANK VOL", "VUURHAARD", "druppel", 1800, 4 : Fx "fx_tankvol", 0.9 : Fx "stem_tankvol", 0.9
    Flits flWater, 900 : Log_ "tank vol"
  End If
End Sub

Sub Jackpot(n)
  Punten n
  jackpots = jackpots + 1
  Toon "JACKPOT", Miljoen(n), "druppel", 1400, 5 : Fx "fx_jackpot", 1 : Fx "stem_jackpot", 0.9
  LichtShow 2, 700 : Flits flWater, 700 : Flits flMidden, 500
End Sub
Dim jackpots : jackpots = 0

' ============================== branden ==============================
Sub KiesVolgende
  Dim k, j
  For k = 1 To 5
    j = (pVolgende(sp) - 1 + k) Mod 5 + 1
    If Not pKlaar(sp, j) Then pVolgende(sp) = j : Exit Sub
  Next
End Sub

Sub StartBrand
  Dim i
  brand = pVolgende(sp) : brandKlaar = False
  brandTijd = 45 : brandGot = 0 : brandPlek = Kies(5) : overslaan = 7
  For i = 1 To 5 : brandRaak(i) = False : Next
  ZetVlam 0
  Select Case brand
    Case 1 : ZetVlam 1
    Case 2 : vlam(2) = 2
    Case 3 : vlam(1) = 2
    Case 4 : vlam(3) = 1 : BankOmhoog 0
    Case 5 : vlam(brandPlek) = 2
  End Select
  Toon BrandNaam(brand), BrandWens(brand), Pak(Array("", "geest", "wagen", "bijl", "hal", "geest"), brand), 2300, 6
  Fx "fx_alarm", 0.9 : Fx "stem_brand", 0.9
  Muziek "muz_brand"
  ZetGI 1, RGB(255, 90, 40)
  LichtShow 2, 900
  Log_ "BRAND " & BrandNaam(brand) & " start"
End Sub

' Bumpers en spinner koelen de motor in de Werkplaats
Sub Koel
  If brand <> 3 Then Exit Sub
  brandGot = brandGot + 1
  If brandGot >= BrandDoel(3) Then
    BrandGewonnen
  ElseIf brandGot Mod 10 = 0 Then
    Toon "KOELEN", "NOG " & (BrandDoel(3) - brandGot), "bijl", 800, 1
  End If
End Sub

Sub BrandVerder(i)
  Dim r
  Select Case brand
    Case 1
      If brandRaak(i) Then Exit Sub
      brandRaak(i) = True
    Case 2
      r = 2 + (brandGot Mod 2) * 2
      If i <> r Then Exit Sub
      vlam(2) = 0 : vlam(4) = 0 : vlam(6 - r) = 2
    Case 5
      If i <> brandPlek Then Exit Sub
      vlam(i) = 0 : brandPlek = (i - 1 + Kies(4)) Mod 5 + 1 : vlam(brandPlek) = 2
    Case Else
      Exit Sub
  End Select
  brandGot = brandGot + 1
  If brandGot >= BrandDoel(brand) Then
    BrandGewonnen
  Else
    Toon "RAAK", "NOG " & (BrandDoel(brand) - brandGot), "druppel", 900, 2
  End If
End Sub

Sub BrandGewonnen
  Dim b, i, n : b = brand
  pKlaar(sp, b) = True : pGeblust(sp) = pGeblust(sp) + 1
  BrandEinde
  Punten BrandLoon(b)
  Toon BrandNaam(b) & " GEBLUST", Miljoen(BrandLoon(b)), "helm", 2600, 7
  Fx "fx_gewonnen", 1 : Fx "stem_geblust", 0.9 : LichtShow 3, 1600 : Flits flWater, 1400
  Log_ "BRAND " & BrandNaam(b) & " geblust"
  n = 0 : For i = 1 To 5 : If pKlaar(sp, i) Then n = n + 1
  Next
  If n = 2 And Not pExtraBrand(sp) Then pExtraBrand(sp) = True : ExtraBal
  If n = 5 Then brandKlaar = True : Toon "INFERNO", "VUURHAARD", "geestgroot", 2500, 6
End Sub
Sub BrandVerloren
  Dim b : b = brand
  BrandEinde
  Toon "VERLOREN", BrandNaam(b), "geest", 2000, 7 : Fx "fx_verloren", 1
  Log_ "BRAND " & BrandNaam(b) & " verloren"
End Sub
Sub BrandEinde
  If multi <> 1 Then ZetVlam 0
  If brand = 4 Then bankTerug = GameTime + 1200
  brand = 0
  KiesVolgende
  ZetGI 1, RGB(255, 160, 80)
  If multi = 0 Then Muziek "muz_rust"
End Sub

' ============================== Vuurhaard ==============================
' Geeft terug hoeveel milliseconden de bal blijft liggen.
Function Vuurhaard
  Dim brandde, had, wasBrand
  brandde = vlam(3) > 0 : had = brandGot : wasBrand = brand
  Vuurhaard = 500
  Schot 3
  If multi = 1 And superKlaar And Not brandde Then
    superKlaar = False
    Punten 5000000 * keer
    Toon "SUPERJACKPOT", Miljoen(5000000 * keer), "geestgroot", 2400, 8
    Fx "fx_super", 1 : Fx "stem_super", 1 : LichtShow 3, 1800 : Klop
    Log_ "superjackpot x" & keer
    keer = Klem(keer + 1, 1, 3)
    ZetVlam 2
    Vuurhaard = 1600 : Exit Function
  End If
  If multi > 0 Or geredTot > GameTime Then Exit Function
  If wasBrand > 0 Then
    If brandde Or brandGot > had Or brand = 0 Then Vuurhaard = 600 Else Vuurhaard = Kluis
    Exit Function
  End If
  If AllesGeblust And brandKlaar Then
    StartInferno : Vuurhaard = 2400
  ElseIf pTank(sp) >= 100 Then
    StartBlussen : Vuurhaard = 2000
  ElseIf brandKlaar Then
    StartBrand : Vuurhaard = 1800
  Else
    Vuurhaard = Kluis
  End If
End Function

' Cadeau als er niets anders klaarstaat
Function Kluis
  Dim l(5), n, i, d(5), dn
  n = 1 : l(1) = "PUNTEN" : dn = 0
  If pTank(sp) < 100 Then n = n + 1 : l(n) = "WATER"
  For i = 1 To 5 : If Not pLetter(sp, i) Then dn = dn + 1 : d(dn) = i
  Next
  If dn > 1 Then n = n + 1 : l(n) = "LETTER"
  If brand > 0 Then n = n + 1 : l(n) = "15 SECONDEN"
  If Not pNood(sp) Then n = n + 1 : l(n) = "NOODUITGANG"
  i = l(Kies(n))
  Fx "fx_kluis", 0.9
  Select Case i
    Case "PUNTEN" : Punten 500000 : Toon "KLUIS", "500.000", "bijl", 1500, 3
    Case "WATER" : Toon "KLUIS", "WATER", "druppel", 1500, 3 : Water 30
    Case "LETTER" : pLetter(sp, d(Kies(dn))) = True : Toon "KLUIS", "LETTER", "bijl", 1500, 3
    Case "15 SECONDEN" : brandTijd = brandTijd + 15 : Toon "KLUIS", "15 SECONDEN", "bijl", 1500, 3
    Case Else : pNood(sp) = True : Toon "KLUIS", "NOODUITGANG", "bijl", 1500, 3
  End Select
  Log_ "kluis " & i
  Kluis = 1100
End Function

' ============================== multiballs ==============================
Sub StartBlussen
  multi = 1 : pTank(sp) = 0 : keer = 1 : superKlaar = False
  ZetVlam 2
  Serveer 2, 15
  Toon "BLUSSEN", "3 BALLEN", "helm", 2600, 8
  Fx "fx_multi", 1 : Fx "stem_blussen", 1 : Muziek "muz_multi"
  ZetGI 1, RGB(120, 190, 255) : LichtShow 3, 1800
  Log_ "MULTI Blussen start"
End Sub
Sub StartUitslaand
  multi = 2 : keer = 1 : bankTerug = 0
  pSlot(sp) = 0
  reddingTot = GameTime + 14000
  Toon "UITSLAANDE BRAND", "3 BALLEN", "geestgroot", 2600, 8
  Fx "fx_multi", 1 : Fx "stem_uitslaand", 1 : Muziek "muz_multi"
  ZetGI 1, RGB(255, 70, 30) : LichtShow 3, 1800
  Log_ "MULTI Uitslaande brand start"
End Sub
Sub StartInferno
  multi = 3 : brandKlaar = False : infernoTijd = 90 : overslaan = 8
  ZetVlam 3
  Serveer 3, 20
  Toon "INFERNO", "BLUS ALLES", "geestgroot", 3000, 9
  Fx "fx_multi", 1 : Fx "stem_inferno", 1 : Muziek "muz_inferno"
  ZetGI 1, RGB(255, 40, 20) : LichtShow 2, 2400
  Log_ "MULTI Inferno start"
End Sub
Sub Serveer(n, sec)
  teSchieten = teSchieten + n : autoNodig = autoNodig + n
  reddingTot = GameTime + sec * 1000
End Sub
Sub MultiKlaar
  Dim m : m = multi
  If m = 0 Then Exit Sub
  Log_ "MULTI " & Pak(Array("", "Blussen", "Uitslaande brand", "Inferno"), m) & " klaar"
  multi = 0 : superKlaar = False : keer = 1
  If brand = 0 Then ZetVlam 0
  If m = 2 Then bankTerug = GameTime + 500
  If ballenVrij + teSchieten > 0 Then
    ZetGI 1, RGB(255, 160, 80) : Muziek "muz_rust"
  End If
End Sub
Sub InfernoTeLaat
  Toon "TE LAAT", "HET VUUR WINT", "geestgroot", 2400, 8 : Fx "fx_verloren", 1
  Log_ "Inferno te laat"
  brandKlaar = False
  MultiKlaar
End Sub
Sub Gered
  Dim i
  Log_ "DEL FUEGO GERED"
  multi = 0 : infernoTijd = 0 : keer = 1 : superKlaar = False
  For i = 1 To 5 : pKlaar(sp, i) = False : Next
  pVolgende(sp) = 1 : pRonde(sp) = pRonde(sp) + 1 : brandKlaar = True
  geredTot = GameTime + 10000
  Punten 50000000
  Toon "DEL FUEGO GERED", "50 MILJOEN", "hal", 5000, 9
  Fx "fx_gered", 1 : Fx "stem_gewonnen", 1 : Muziek "muz_rust" : Klop
  ZetGI 1, RGB(90, 170, 255) : LichtShow 3, 5000
  Straks 10000, "GeredVoorbij", 0
End Sub
Sub GeredVoorbij(n)
  If toestand = T_SPEL And Not gekanteld And multi = 0 And brand = 0 Then ZetGI 1, RGB(255, 160, 80)
End Sub

' ============================== tijd ==============================
Dim laatsteKlok : laatsteKlok = 0
Sub Klok
  Dim dt, stil
  dt = (GameTime - laatsteKlok) / 1000 : laatsteKlok = GameTime
  If dt > 0.5 Then dt = 0.5
  tiltMeter = Klem(tiltMeter - dt * 3, 0, 20)
  If toestand <> T_SPEL Or gekanteld Then Exit Sub
  hitte = Klem(hitte - dt * 0.03, 0, 5.9)
  If skillBaan > 0 And skillStart > 0 And GameTime - skillStart > 7000 Then skillBaan = 0
  If superSkillTot > 0 And GameTime > superSkillTot Then superSkillTot = 0 : PoortBoven.Open = False
  If superSkillTot > 0 And skillStart > 0 And GameTime - skillStart > 4500 Then PoortBoven.Open = False
  If bankTerug > 0 And GameTime > bankTerug Then bankTerug = 0 : BankOmhoog 1
  ' De tijd staat stil zolang niemand kan spelen
  stil = (ballenVrij - Abs(haardVol) - kelderVol <= 0) Or Not afgeschoten
  If stil Then Exit Sub
  If brand > 0 Then
    brandTijd = brandTijd - dt
    If brandTijd <= 0 Then
      BrandVerloren
    Else
      If brandTijd < 10 And Int(brandTijd) <> Int(brandTijd + dt) Then Fx "fx_tel", 0.6
      Laai dt
    End If
  End If
  If multi = 3 Then
    infernoTijd = infernoTijd - dt
    If infernoTijd <= 0 Then InfernoTeLaat Else Laai dt
  End If
End Sub
' Het vuur slaat over naar een schot naast een schot dat al brandt
Sub Laai(dt)
  Dim i, r(5), n, v, vol
  overslaan = overslaan - dt * (1 + 0.18 * Trap + 0.35 * pRonde(sp))
  If overslaan > 0 Then Exit Sub
  overslaan = 7.5 : If multi = 3 Then overslaan = 6
  n = 0
  For i = 1 To 5
    v = False
    If i > 1 Then If vlam(i - 1) > 0 Then v = True
    If i < 5 Then If vlam(i + 1) > 0 Then v = True
    If v And vlam(i) < 3 Then n = n + 1 : r(n) = i
  Next
  If n = 0 Then Exit Sub
  i = r(Kies(n)) : vlam(i) = vlam(i) + 1
  Fx "fx_vuur", 0.7 : Flits flRechts, 250
  vol = True
  For i = 1 To 5 : If vlam(i) < 3 Then vol = False
  Next
  If brand > 0 And vol Then BrandVerloren
End Sub
