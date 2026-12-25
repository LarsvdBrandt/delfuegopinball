' ============================== het puntjesscherm, 128 x 32 ==============================
' Alles wordt in een rij van 4096 kleuren getekend en in één keer op het scherm gezet. Werkt zonder extra programma's.
Dim kl(15), leeg(4095), gliefB(2, 127), gliefP(2, 127)
Dim plaat : Set plaat = CreateObject("Scripting.Dictionary")
Dim buf

' Zet een letter om naar een lijst plekken, zodat tekenen snel gaat
Sub Glief(f, c, b, hex)
  Dim p(), n, y, x, v
  ReDim p(200) : n = 0
  For y = 0 To Len(hex) \ 3 - 1
    v = CLng("&H" & Mid(hex, y * 3 + 1, 3))
    For x = 0 To b - 1
      If v And (2 ^ (11 - x)) Then p(n) = y * 128 + x : n = n + 1
    Next
  Next
  If n = 0 Then n = 1 : p(0) = 0
  ReDim Preserve p(n - 1)
  gliefB(f, c) = b : gliefP(f, c) = p
End Sub
Function Breed(f, t)
  Dim i, c, w : w = 0
  For i = 1 To Len(t)
    c = Asc(Mid(t, i, 1))
    If c = 32 Then w = w + 3 + f Else w = w + gliefB(f, c And 127) + 1
  Next
  Breed = w - 1
End Function
Sub Schrijf(t, x, y, f, k)
  Dim i, c, o, p, q, g
  p = x
  For i = 1 To Len(t)
    c = Asc(Mid(t, i, 1)) And 127
    If c = 32 Then
      p = p + 3 + f
    ElseIf gliefB(f, c) > 0 Then
      If p >= 0 And p + gliefB(f, c) <= 128 Then
        q = y * 128 + p : g = gliefP(f, c)
        For Each o In g : buf(q + o) = k : Next
      End If
      p = p + gliefB(f, c) + 1
    End If
  Next
End Sub
Sub Midden(t, x0, x1, y, f, k) : Schrijf t, x0 + (x1 - x0 - Breed(f, t)) \ 2, y, f, k : End Sub
' Zwart vlak onder een tekst, zodat hij leesbaar blijft over een plaatje
Sub Vlak(x0, y0, x1, y1, k)
  Dim x, y
  For y = y0 To y1 : For x = y * 128 + x0 To y * 128 + x1 : buf(x) = k : Next : Next
End Sub
' Grootste letter die nog past
Function Past(t, ruimte)
  Past = 0
  If Breed(1, t) <= ruimte Then Past = 1
  If Breed(2, t) <= ruimte Then Past = 2
End Function
Function PlaatVan(naam)
  Dim a, s, i, n, j, c, k
  If plaat.Exists(naam) Then PlaatVan = plaat(naam) : Exit Function
  s = PlaatjesTekst(naam) : a = leeg : i = 0
  For j = 1 To Len(s) - 1 Step 2
    c = Asc(Mid(s, j, 1)) : If c > 90 Then n = c - 87 Else n = c - 48
    k = kl(CLng("&H" & Mid(s, j + 1, 1)))
    For c = 1 To n : a(i) = k : i = i + 1 : Next
  Next
  plaat(naam) = a : PlaatVan = a
End Function

' ---------- meldingen ----------
Dim mA(7), mB(7), mBeeld(7), mDuur(7), mPrio(7), mN : mN = 0
Dim nuA, nuB, nuBeeld, nuTot, nuPrio, nuBegin : nuTot = 0 : nuPrio = 0
' Hogere voorrang gaat voor; anders netjes achteraan sluiten
Sub Toon(a, b, beeld, ms, prio)
  If GameTime >= nuTot Or prio >= nuPrio Then
    If GameTime < nuTot And nuPrio > 3 And prio = nuPrio And nuTot - GameTime > 500 Then
      InRij a, b, beeld, ms, prio
    Else
      nuA = a : nuB = b : nuBeeld = beeld : nuTot = GameTime + ms : nuPrio = prio : nuBegin = GameTime : tekenNu = True
    End If
  ElseIf prio >= 3 Then
    InRij a, b, beeld, ms, prio
  End If
End Sub
Sub InRij(a, b, beeld, ms, prio)
  If mN > 7 Then Exit Sub
  mA(mN) = a : mB(mN) = b : mBeeld(mN) = beeld : mDuur(mN) = ms : mPrio(mN) = prio : mN = mN + 1
End Sub
Sub WisToon : mN = 0 : nuTot = 0 : nuPrio = 0 : tekenNu = True : End Sub
Sub VolgendeToon
  Dim i
  If GameTime < nuTot Or mN = 0 Then Exit Sub
  nuTot = 0
  Dim a, b, c, d, e : a = mA(0) : b = mB(0) : c = mBeeld(0) : d = mDuur(0) : e = mPrio(0)
  For i = 1 To mN - 1
    mA(i - 1) = mA(i) : mB(i - 1) = mB(i) : mBeeld(i - 1) = mBeeld(i) : mDuur(i - 1) = mDuur(i) : mPrio(i - 1) = mPrio(i)
  Next
  mN = mN - 1
  Toon a, b, c, d, e
End Sub

' ---------- tekenen ----------
Dim tekenNu, schermNr, scoreNieuw, regelA, regelB : tekenNu = True : schermNr = 0
Sub SchermBij
  schermNr = schermNr + 1
  VolgendeToon
  If schermNr Mod 2 = 1 And Not tekenNu Then Exit Sub   ' vijftien keer per seconde is genoeg
  tekenNu = False
  If GameTime < nuTot Then
    TekenMelding
  ElseIf toestand = T_WACHT Then
    TekenWacht
  ElseIf toestand = T_NAAM Then
    TekenNaam
  Else
    TekenStand
  End If
  If kast Then
    ScherLoos.DMDColoredPixels = buf
  Else
    Scherm.DMDColoredPixels = buf
  End If
  FlexBij
End Sub

Sub TekenMelding
  Dim x0, f, t, kA, kB, water
  t = GameTime - nuBegin
  water = (nuBeeld = "druppel" Or nuBeeld = "kraan" Or nuBeeld = "helm")
  If nuBeeld = "" Then
    buf = leeg : x0 = 0
  ElseIf nuBeeld = "geestgroot" Then
    If t < 450 Or (t > 900 And t < 1150) Then buf = PlaatVan(nuBeeld) : regelA = nuA : regelB = nuB : Exit Sub
    buf = PlaatVan("vuur" & (schermNr \ 2) Mod 6) : x0 = 0
  Else
    buf = PlaatVan(nuBeeld) : x0 = 42
  End If
  kA = kl(5) : kB = kl(4)
  If water Then kA = kl(13) : kB = kl(12)
  If nuPrio >= 5 And (GameTime \ 120) Mod 2 = 0 Then kA = kl(15)
  f = Past(nuA, 127 - x0)
  If nuB = "" Then
    Midden nuA, x0, 128, Pak(Array(12, 10, 8), f), f, kA
  Else
    If x0 = 0 And nuBeeld <> "" Then Vlak 0, 0, 127, 25, 0
    Midden nuA, x0, 128, Pak(Array(6, 3, 1), f), f, kA
    f = Past(nuB, 127 - x0) : If f > 1 Then f = 1
    Midden nuB, x0, 128, Pak(Array(21, 18), f), f, kB
  End If
  regelA = nuA : regelB = nuB
End Sub

Sub TekenStand
  Dim s, f, r, i, k
  If brand > 0 Or multi = 3 Then
    buf = PlaatVan("vuur" & (schermNr \ 2) Mod 6)
    Vlak 0, 24, 127, 31, 0
  ElseIf multi > 0 Then
    buf = PlaatVan("water" & (schermNr \ 2) Mod 6)
    Vlak 0, 24, 127, 31, 0
  Else
    buf = leeg
  End If
  s = Punt(score(sp)) : If score(sp) = 0 Then s = "00"
  If spelers > 1 And brand = 0 And multi = 0 Then
    ' alle spelers in beeld, wie aan de beurt is groot
    f = Past(s, 126) : If f > 1 Then f = 1
    Midden s, 0, 128, 10, f, kl(5)
    For i = 1 To spelers
      If i <> sp Then
        Select Case i
          Case 1 : Schrijf Punt(score(1)), 0, 0, 0, kl(3)
          Case 2 : r = Punt(score(2)) : Schrijf r, 128 - Breed(0, r), 0, 0, kl(3)
          Case 3 : Schrijf Punt(score(3)), 0, 24, 0, kl(3)
          Case 4 : r = Punt(score(4)) : Schrijf r, 128 - Breed(0, r), 24, 0, kl(3)
        End Select
      End If
    Next
    If sp < 3 And spelers < 3 Then Schrijf "BAL " & balNr, 0, 25, 0, kl(3)
  Else
    f = Past(s, 126)
    Midden s, 0, 128, Pak(Array(7, 6, 3), f), f, kl(5)
    r = StandRegel
    k = kl(4) : If multi = 1 Then k = kl(12)
    If multi > 0 Or brand > 0 Then
      Midden r, 0, 128, 24, 0, k
    Else
      Schrijf "BAL " & balNr, 0, 25, 0, kl(3)
      TekenTank
    End If
  End If
  regelA = s : regelB = StandRegel
End Sub
' De tank als blauwe balk rechtsonder
Sub TekenTank
  Dim n
  Schrijf "TANK", 52, 25, 0, kl(12)
  Vlak 78, 25, 127, 31, kl(10)
  n = Int(pTank(sp) * 48 / 100)
  If n > 0 And (pTank(sp) < 100 Or (GameTime \ 200) Mod 2 = 0) Then Vlak 79, 26, 78 + n, 30, kl(12)
End Sub
Function StandRegel
  If gekanteld Then
    StandRegel = "TILT"
  ElseIf multi = 3 Then
    StandRegel = "INFERNO  " & Int(infernoTijd + 0.99)
  ElseIf multi = 1 Then
    If superKlaar Then StandRegel = "SUPER IN DE VUURHAARD" Else StandRegel = "BLUSSEN " & keer & "X"
  ElseIf multi = 2 Then
    StandRegel = "RAMPS = JACKPOT " & keer & "X"
  ElseIf brand > 0 Then
    StandRegel = BrandNaam(brand) & " " & Int(brandTijd + 0.99) & "  NOG " & (BrandDoel(brand) - brandGot)
  Else
    StandRegel = "BAL " & balNr & "  TANK " & pTank(sp) & "%"
  End If
End Function

' ---------- wachtstand: bladzijden die rondgaan ----------
Sub TekenWacht
  Dim t, i, r
  t = (GameTime \ 100) Mod 280   ' 28 seconden
  If t < 40 Then
    buf = PlaatVan("vuur" & (schermNr \ 2) Mod 6)
    Midden "DEL FUEGO", 0, 128, 1, 2, kl(5) : regelA = "DEL FUEGO" : regelB = "PINBALL WEERT"
  ElseIf t < 75 Then
    buf = PlaatVan("hal") : Midden "BLUS HET", 42, 128, 3, 1, kl(13) : Midden "VUUR", 42, 128, 17, 1, kl(9) : regelA = "BLUS HET VUUR" : regelB = "HET IS MIDDERNACHT"
  ElseIf t < 110 Then
    buf = leeg : If (GameTime \ 500) Mod 2 = 0 Then Midden "DRUK START", 0, 128, 5, 2, kl(6)
    Midden "VRIJ SPEL", 0, 128, 24, 0, kl(4) : regelA = "DRUK START" : regelB = "VRIJ SPEL"
  ElseIf t < 190 Then
    i = (t - 110) \ 16 + 1 : buf = PlaatVan("toren") : Vlak 0, 0, 127, 31, 0
    If i = 1 Then r = "KAMPIOEN" Else r = "NUMMER " & i
    Midden r, 0, 128, 0, 0, kl(3)
    Schrijf rNaam(i), 2, 12, 2, kl(5)
    r = Punt(rScore(i)) : Schrijf r, 127 - Breed(Past(r, 88), r), 14, Past(r, 88), kl(4) : regelA = i & ". " & rNaam(i) : regelB = r
  ElseIf t < 215 Then
    buf = PlaatVan("druppel") : Midden "VUL DE TANK", 38, 128, 6, 0, kl(12) : Midden "RAMPS EN SPINNER", 38, 128, 18, 0, kl(4) : regelA = "VUL DE TANK" : regelB = "RAMPS EN SPINNER"
  ElseIf t < 240 Then
    buf = PlaatVan("geest") : Midden "5 BRANDEN", 40, 128, 2, 1, kl(9) : Midden "DAN INFERNO", 40, 128, 20, 0, kl(4) : regelA = "BLUS 5 BRANDEN" : regelB = "DAN INFERNO"
  Else
    If spelTeller = 0 Then
      buf = PlaatVan("wagen") : Midden "WEERT", 46, 128, 3, 1, kl(5) : Midden "112", 46, 128, 17, 1, kl(9) : regelA = "WEERT" : regelB = "112"
    Else
      buf = leeg : Midden "LAATSTE SPEL", 0, 128, 0, 0, kl(3) : regelB = ""
      For i = 1 To Klem(spelers, 1, 4)
        r = Punt(score(i))
        If spelers <= 1 Then
          Midden r, 0, 128, 12, Past(r, 126), kl(5)
        ElseIf spelers = 2 Then
          Midden r, 0, 128, 9 + (i - 1) * 12, 0, kl(5)
        Else
          Schrijf r, ((i - 1) Mod 2) * 64 + 2, 11 + ((i - 1) \ 2) * 11, 0, kl(5)
        End If
        If i = 1 Then regelA = r
      Next
    End If
  End If
End Sub

' ============================== FlexDMD (mag ontbreken) ==============================
Dim flex, flexA, flexB, flexWasA, flexWasB : Set flex = Nothing
Sub StartFlex
  If FlexAan = 0 Then Exit Sub
  Dim f, groep, l1, l2
  On Error Resume Next
  Set f = CreateObject("FlexDMD.FlexDMD")
  If Err.Number <> 0 Or IsEmpty(f) Then Err.Clear : On Error Goto 0 : Exit Sub
  f.GameName = cGameName : f.TableFile = Tafel.Filename & ".vpx"
  f.Width = 128 : f.Height = 32 : f.Color = RGB(255, 110, 20) : f.RenderMode = 1 : f.Clear = True : f.Run = True
  Set groep = f.NewGroup("alles") : groep.SetSize 128, 32
  Set l1 = f.NewLabel("a", f.NewFont("FlexDMD.Resources.udmd-f7by13.fnt", vbWhite, vbWhite, 0), "DEL FUEGO")
  Set l2 = f.NewLabel("b", f.NewFont("FlexDMD.Resources.udmd-f5by7.fnt", vbWhite, vbWhite, 0), "BLUS HET VUUR")
  groep.AddActor l1 : groep.AddActor l2
  f.LockRenderThread : f.Stage.AddActor groep : f.UnlockRenderThread
  If Err.Number = 0 Then Set flex = f : Set flexA = l1 : Set flexB = l2 Else Err.Clear
  On Error Goto 0
  If Not flex Is Nothing Then Log_ "FlexDMD aan"
End Sub
Sub FlexBij
  If flex Is Nothing Then Exit Sub
  If regelA = flexWasA And regelB = flexWasB Then Exit Sub
  flexWasA = regelA : flexWasB = regelB
  On Error Resume Next
  flex.LockRenderThread
  flexA.Text = regelA : flexA.SetAlignedPosition 64, 11, 4
  flexB.Text = regelB : flexB.SetAlignedPosition 64, 25, 4
  flex.UnlockRenderThread
  On Error Goto 0
End Sub
Sub StopFlex
  If flex Is Nothing Then Exit Sub
  On Error Resume Next
  flex.Run = False
  On Error Goto 0
  Set flex = Nothing
End Sub

' ============================== B2S-achterglas (mag ontbreken) ==============================
Dim b2sAan : b2sAan = False
On Error Resume Next
ExecuteGlobal GetTextFile("controller.vbs")
On Error Goto 0
Sub StartB2S
  On Error Resume Next
  LoadEM
  b2sAan = B2SOn
  If Err.Number <> 0 Then b2sAan = False
  On Error Goto 0
  If b2sAan Then Log_ "B2S aan"
End Sub
Sub StopB2S
  If Not b2sAan Then Exit Sub
  On Error Resume Next
  Controller.Stop
  On Error Goto 0
End Sub
Sub B2SData(id, v)
  If Not b2sAan Then Exit Sub
  On Error Resume Next
  Controller.B2SSetData id, v
  On Error Goto 0
End Sub
Sub ScoreNaarB2S
  Dim i
  If Not b2sAan Then Exit Sub
  On Error Resume Next
  For i = 1 To 4
    Controller.B2SSetScorePlayer i, CLng(score(i) - Int(score(i) / 1000000000) * 1000000000) ' negen cijfers, daarna rond
  Next
  On Error Goto 0
End Sub
Sub B2SStand(wat)
  Dim i
  B2SData 60, 0
  B2SData 61, JaNee(wat <> "spel")
  For i = 1 To 4 : B2SData 40 + i, 0 : Next
End Sub
' Lampen op het achterglas: 1-6 vlammen, 11 ogen, 12 titel, 13 water, 41-44 speler, 50 bal, 60 tilt, 61 spel klaar
Dim b2sWas(70), b2sNr : b2sNr = 0
Sub B2SLamp(id, v)
  If b2sWas(id) <> v Then b2sWas(id) = v : B2SData id, v
End Sub
Sub B2SBij
  Dim i, heet
  If Not b2sAan Then Exit Sub
  b2sNr = b2sNr + 1
  If scoreNieuw Then scoreNieuw = False : ScoreNaarB2S
  heet = (brand > 0 Or multi > 0 Or toestand = T_WACHT)
  For i = 1 To 6 : B2SLamp i, JaNee(((b2sNr + i * 5) Mod 7 > 2 And heet) Or (b2sNr + i * 3) Mod 11 > 6) : Next
  B2SLamp 11, JaNee(heet And (b2sNr \ 4) Mod 2 = 0)
  B2SLamp 12, JaNee(toestand <> T_WACHT Or (b2sNr \ 8) Mod 2 = 0)
  B2SLamp 13, JaNee(flitsTot(6) > GameTime Or multi = 1 Or geredTot > GameTime)
  For i = 1 To 4 : B2SLamp 40 + i, JaNee(toestand = T_SPEL And sp = i) : Next
  For i = 1 To 5 : B2SLamp 50 + i, JaNee(toestand = T_SPEL And balNr = i) : Next
End Sub
