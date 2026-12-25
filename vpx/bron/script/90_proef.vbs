' ============================== proefbank (standaard uit) ==============================
' Alleen aan via de opdrachtregel van Visual Pinball: -c1 robot | schoten | regen | foto. Zie vpx/test.
Dim proefStand, proefWat, proefKeuze, proefSpoor, proefVorig : proefStand = 0 : proefWat = "" : proefKeuze = "" : proefSpoor = ""
Sub LeesProef
  On Error Resume Next
  proefWat = CStr(GetCustomParam(1)) : proefKeuze = CStr(GetCustomParam(2))
  If CStr(GetCustomParam(4)) <> "" Then Rnd -1 : Randomize CLng(GetCustomParam(4))
  On Error Goto 0
  Select Case proefWat
    Case "robot" : proefStand = 1
    Case "schoten" : proefStand = 2
    Case "foto" : proefStand = 3
    Case "regen" : proefStand = 4
    Case Else : proefStand = 0
  End Select
End Sub
Sub Log_(t)
  If proefStand > 0 Then Debug.Print Int(GameTime / 100) / 10 & " " & t
End Sub
Sub ProefZag(n)
  If n <> proefVorig Then proefSpoor = proefSpoor & " " & n
  proefVorig = n
  If proefStand = 1 Then RobotZag n
End Sub
Sub ProefTik
  If proefStand = 1 Then RobotTik
  If proefStand = 2 Then SchotTik
  If proefStand = 3 Then FotoTik
  If proefStand = 4 Then RegenTik
End Sub

' Plek van een bal op een flipper: afstand langs de flipper (d) en erboven (h). k = 1 links, 2 rechts.
Function FlipD(b, k)
  Dim dx : dx = b.X - 292 : If k = 2 Then dx = 596 - b.X
  FlipD = dx * 0.8616 + (b.Y - 1800) * 0.5075
End Function
Function FlipH(b, k)
  Dim dx : dx = b.X - 292 : If k = 2 Then dx = 596 - b.X
  FlipH = dx * 0.5075 - (b.Y - 1800) * 0.8616
End Function

' ---------- schoten: elke keer een bal over de flipper of recht vooruit ----------
Dim pMeet, pNr, pFase, pBal, pT0, pD, pK, pTxt : pNr = 0 : pFase = 0
Sub SchotBal(x, y, vx, vy)
  Maker.Enabled = True : Set pBal = Maker.CreateBall : Maker.Kick 0, 0 : Maker.Enabled = False
  pBal.X = x : pBal.Y = y : pBal.Z = 25 : pBal.VelX = vx : pBal.VelY = vy : pBal.VelZ = 0
End Sub
Sub SchotTik
  Dim i, x, v, a, d
  If GameTime < 800 Then Exit Sub
  Select Case pFase
    Case 0
      pNr = pNr + 1 : pT0 = GameTime : proefSpoor = "" : proefVorig = "" : pFase = 1
      If proefKeuze = "recht" Then
        i = (pNr - 1) Mod 14 : v = 24 + ((pNr - 1) \ 14) * 6
        Select Case i
          Case 0, 1 : pTxt = "Ladder" : x = 534 : a = -30.7 + i * 1.2
          Case 2, 3 : pTxt = "Slang" : x = 534 : a = -17.8 + (i - 2) * 1.2
          Case 4, 5 : pTxt = "Kelder" : x = 534 : a = -9 + (i - 4) * 1.2
          Case 6, 7 : pTxt = "HaardR" : x = 534 : a = -1.3 + (i - 6)
          Case 8, 9 : pTxt = "HaardL" : x = 354 : a = 8.6 + (i - 8)
          Case 10, 11 : pTxt = "Hydrant" : x = 354 : a = 18.4 + (i - 10) * 1.2
          Case Else : pTxt = "Sirene" : x = 354 : a = 30.6 - (i - 12) * 1.2
        End Select
        If v > 60 Then QuitPlayer 2
        pTxt = pTxt & " v" & v & " a" & a
        SchotBal x, 1733, v * Sin(a * 0.01745329), -v * Cos(a * 0.01745329) : pFase = 3
      Else
        pK = 1 + pNr Mod 2 : pD = 25 + Rnd * 88
        If pNr Mod 4 < 2 Then
          SchotBal 129 + (pK - 1) * 630, 1580, 0, 4 + Rnd * 8
        Else ' losse val op de flipper
          SchotBal 315 + (pK - 1) * 258 + (Rnd * 90 - 20) * (3 - 2 * pK), 1350 + Rnd * 250, Rnd * 8 - 4, Rnd * 21 : pD = Rnd * 60
        End If
      End If
    Case 1
      d = FlipD(pBal, pK)
      If GameTime - pT0 > 5000 Or pBal.Y > 1900 Then
        pBal.X = 444 : pBal.Y = 2060 : pBal.VelX = 0 : pBal.VelY = 5 : pFase = 5 : pT0 = GameTime
      ElseIf d >= pD And d < 118 And FlipH(pBal, pK) < 50 And pBal.Y > 1700 Then
        pTxt = Pak(Array("", "L", "R"), pK) & " d" & Int(d) & " v" & Int(Sqr(pBal.VelX ^ 2 + pBal.VelY ^ 2))
        pMeet = "MEET " & Int(d * 10) / 10 & " " & Int(FlipH(pBal, pK) * 10) / 10 & " " & Int(pBal.VelX * (3 - 2 * pK) * 100) / 100 & " " & Int(pBal.VelY * 100) / 100
        If pK = 1 Then FlipperL.RotateToEnd Else FlipperR.RotateToEnd
        proefSpoor = "" : proefVorig = "" : pFase = 2 : pT0 = GameTime
      End If
    Case 2
      If GameTime - pT0 > 70 Then pTxt = pTxt & " uit" & Int(Sqr(pBal.VelX ^ 2 + pBal.VelY ^ 2)) & " h" & Int(Atn(pBal.VelX / (-pBal.VelY + 0.01)) * 57.3) : pFase = 3 : Debug.Print pMeet & " " & Int(pBal.VelX * (3 - 2 * pK) * 100) / 100 & " " & Int(pBal.VelY * 100) / 100 & " " & Int(pBal.X) & " " & Int(pBal.Y)
    Case 3
      If GameTime - pT0 > 250 Then FlippersUit
      If (GameTime - pT0 > 600 And pBal.Y > 1500 And pBal.VelY > 0) Or GameTime - pT0 > 6500 Then
        If GameTime - pT0 > 6500 Then proefSpoor = proefSpoor & " op" & Int(pBal.X) & "/" & Int(pBal.Y) & "/" & Int(pBal.Z) & "/v" & Int(Abs(pBal.VelX) + Abs(pBal.VelY))
        Debug.Print "S " & pTxt & " >" & proefSpoor & " t" & (GameTime - pT0)
        pBal.X = 444 : pBal.Y = 2060 : pBal.Z = 25 : pBal.VelX = 0 : pBal.VelY = 5 : pBal.VelZ = 0 : pFase = 5 : pT0 = GameTime
      End If
    Case 5
      If GameTime - pT0 > 3000 Then Debug.Print "S KWIJT x" & Int(pBal.X) & " y" & Int(pBal.Y) : pBal.X = 444 : pBal.Y = 2060 : pT0 = GameTime
  End Select
End Sub
Sub ProefGat
  Gat.DestroyBall : FlippersUit
  Val1.IsDropped = False : Val2.IsDropped = False : Val3.IsDropped = False
  If pFase = 3 Or pFase = 2 Then Debug.Print "S " & pTxt & " >" & proefSpoor & " gat t" & (GameTime - pT0)
  pFase = 0
End Sub

' ---------- regen: ballen op willekeurige plekken en snelheden, zoekt plekken waar er een blijft liggen ----------
Dim gB(4), gX(4), gY(4), gT(4), gS(4), gN, gVast, gKlaar, gM : gM = 4 : gN = 0 : gVast = 0 : gKlaar = False
Sub RegenPlek(i)
  Dim r, a, v
  r = Rnd : gN = gN + 1
  With gB(i)
    If r < 0.5 Then ' vanaf een flipper, met elke snelheid
      a = (Rnd * 72 - 36) * 0.01745329 : v = 18 + Rnd * 44
      .X = 354 + Int(Rnd * 2) * 180 : .Y = 1700 : .VelX = v * Sin(a) : .VelY = -v * Cos(a)
    ElseIf r < 0.75 Then ' tussen de bumpers
      .X = 590 + Rnd * 50 : .Y = 420 + Rnd * 30 : .VelX = Rnd * 40 - 20 : .VelY = Rnd * 40 - 20
    ElseIf r < 0.9 Then ' boven de banen
      .X = 480 + Rnd * 220 : .Y = 110 : .VelX = Rnd * 24 - 12 : .VelY = Rnd * 6
    Else ' langs de zijkanten
      .X = 130 + Int(Rnd * 2) * 628 : .Y = 1420 : .VelX = Rnd * 16 - 8 : .VelY = Rnd * 20 - 10
    End If
    .Z = 25 : .VelZ = 0
    gS(i) = "van " & Int(.X) & "," & Int(.Y) & " v " & Int(.VelX) & "," & Int(.VelY)
    gX(i) = .X : gY(i) = .Y : gT(i) = GameTime
  End With
End Sub
Sub RegenTik
  Dim i, b
  If GameTime < 800 Then Exit Sub
  If Not gKlaar Then
    gKlaar = True : If CStr(GetCustomParam(3)) <> "" Then gM = CInt(GetCustomParam(3)) - 1
    For i = 0 To gM : SchotBal 300 + i * 70, 1500, 0, 0 : Set gB(i) = pBal : RegenPlek i : Next
  End If
  If Val1.IsDropped Then Val1.IsDropped = False
  If Val2.IsDropped Then Val2.IsDropped = False
  If Val3.IsDropped Then Val3.IsDropped = False
  For i = 0 To gM
    Set b = gB(i)
    If b.Y > 1950 Or (b.X > 872 And b.Y > 1500) Then
      RegenPlek i
    ElseIf Abs(b.X - gX(i)) + Abs(b.Y - gY(i)) > 15 Then
      gX(i) = b.X : gY(i) = b.Y : gT(i) = GameTime
    ElseIf GameTime - gT(i) > 3000 + Sgn(gM) * 7000 Then ' met meer ballen mag de duw van BalStil eerst helpen
      gVast = gVast + 1 : Debug.Print "VAST x" & Int(b.X) & " y" & Int(b.Y) & " z" & Int(b.Z) & " " & gS(i) : RegenPlek i
    End If
  Next
  If gM > 0 And tikNr Mod 50 = 0 Then BalStil
  If tikNr Mod 500 = 0 Then Debug.Print "REGEN " & gN & " ballen, " & gVast & " vast"
End Sub

' ---------- robot: speelt hele potten ----------
Dim rSpel, rRust, rVeer, rWilD(2), rFlipT(2), rAantal, rKunde, rDoel(2), rBezig(2)
rSpel = 0 : rRust = 0 : rVeer = 0
Dim rLaatst(3)
Dim rMik : rMik = ""
Sub MikLog
  If rMik <> "" Then Log_ rMik
  rMik = ""
End Sub
Sub RobotZag(n)
  If rMik <> "" Then rMik = rMik & " " & n
  rLaatst(3) = rLaatst(2) : rLaatst(2) = rLaatst(1) : rLaatst(1) = n
End Sub
Sub RobotWeg
  MikLog
  Dim w : w = "midden" : If Left(rLaatst(1), 3) = "uit" Then w = rLaatst(1)
  If w = "midden" Then
    If GameTime - rSloeg > 900 Then
      w = "midden zonder klap" & rDoor
    Else
      w = "midden na klap" & rDoor
    End If
  End If
  Log_ "WEG " & w
End Sub
Dim rSloeg, rDoor : rSloeg = 0 : rDoor = ""
' Richting (graden, naar de overkant) die een bal krijgt als de flipper nu slaat. Gepast op ruim
' tweeduizend gemeten schoten uit de schotentest (rollend en vallend apart): mediaan 0,9 graad ernaast.
Dim rRol, rVal
rRol = Array(3.565, 8.957, -1.068, 10.649, -1.148, 10.862, -0.047, 12.178, -4.935, 0.145, -0.838, 2.097, 3.236, -4.875, -0.321, 4.810, 8.231, 2.214, 3.754, 9.063, -8.855, 0.394, 6.214, -6.934, 4.461)
rVal = Array(-3.416, 14.683, 0.519, 26.401, -1.871, 17.367, -0.117, 9.932, 6.853, -0.796, 0.397, -0.528, 12.843, 43.112, 15.920, 1.907, 1.063, 0.357, -7.216, -16.383, -3.875, 1.298, 8.537, 21.238, 9.127)
Function RobotHoek(b, k, dd, hh)
  Dim vx, d, h, a, n, i, x
  vx = b.VelX : If k = 2 Then vx = -vx
  d = dd / 60 - 1 : h = (hh - 43) / 5 : a = (vx * 0.8616 + b.VelY * 0.5075) / 8 : n = (vx * 0.5075 - b.VelY * 0.8616) / 10
  x = Array(1, d, h, a, n, d * d, d * h, d * a, d * n, h * h, h * a, h * n, a * a, a * n, n * n, d * d * d, d * d * a, d * d * n, d * a * a, d * a * n, d * n * n, a * a * a, a * a * n, a * n * n, n * n * n)
  RobotHoek = 0
  For i = 0 To 24
    If n > -0.45 Then RobotHoek = RobotHoek + rRol(i) * x(i) Else RobotHoek = RobotHoek + rVal(i) * x(i)
  Next
End Function
' Richting naar een doel: 1 Ladderwagen, 2 Slang, 3 Vuurhaard, 4 Hydrant, 5 Sirene, 6 Kelder, 7 doelen
Function RobotRicht(b, k, s)
  Dim x, y
  x = Pak(Array(0, 62, 256, 508, 656, 818, 370, 64), s) : y = Pak(Array(0, 930, 860, 720, 860, 930, 704, 1156), s)
  If s = 7 And k = 1 Then x = 822 : y = 1125
  If s = 6 And Not BankNeer Then ' op een valdoel dat nog staat
    If Val3.IsDropped = 0 Then x = 419
    If Val1.IsDropped = 0 Then x = 322
    If Val2.IsDropped = 0 Then x = 370
  End If
  If k = 1 Then x = x - b.X Else x = b.X - x
  RobotRicht = Atn(x / (b.Y - y)) * 57.2958
End Function
Function RobotKan(k, s) : RobotKan = (s = 3 Or s = 7 Or (k = 1 And (s = 4 Or s = 5)) Or (k = 2 And (s = 1 Or s = 2 Or s = 6))) : End Function
' Wat wil de robot raken met flipper k?
Function RobotWens(k)
  Dim w(7), i, best
  For i = 1 To 7 : w(i) = Rnd : Next
  w(2) = w(2) + 1.2 : w(4) = w(4) + 1.2 ' een ramp is altijd goed: water, en een rustige bal
  If BankNeer Then w(6) = 3 Else If multi = 0 Then w(6) = w(6) + 0.7
  If superSkillTot > GameTime Then w(2) = 9
  If multi = 2 Then
    w(2) = w(2) + 3 : w(4) = w(4) + 3
  ElseIf superKlaar Then
    w(3) = 20
  ElseIf multi > 0 Or brand = 1 Or brand = 5 Then
    For i = 1 To 5
      If vlam(i) > 0 Then w(i) = w(i) + 4 + vlam(i)
      If brand = 1 Then If brandRaak(i) Then w(i) = Rnd
    Next
  ElseIf brand = 2 Then
    w(2 + (brandGot Mod 2) * 2) = 9
  ElseIf brand = 3 Then
    w(1) = 6 : w(5) = 4
  ElseIf brand = 4 Then
    w(6) = 9
  ElseIf pTank(sp) >= 100 Or brandKlaar Then
    w(3) = 9
  End If
  If rVoor = "slot" And multi = 0 Then w(6) = 20
  If Left(rVoor, 5) = "brand" And multi = 0 And brand = 0 And afgeschoten Then w(3) = 25
  If (Left(rVoor, 7) = "verlies" And brand > 0) Or (rVoor = "finaleweg" And multi = 3) Then
    For i = 1 To 6 : w(i) = 0 : Next
    w(2) = 9 : w(4) = 9 : If brand = 2 Then w(4) = 0 : w(5) = 6 ' de Zolder wil juist om en om; links de Sirene, die houdt de bal rustig
  End If
  best = -1
  For i = 1 To 7
    If RobotKan(k, i) And w(i) > best Then best = w(i) : RobotWens = i
  Next
  If k = 2 And RobotWens = 3 Then RobotWens = 2 ' de Vuurhaard gaat het best van links: eerst de Slang
End Function
Function RobotFout : RobotFout = (Rnd + Rnd + Rnd - 1.5) * rKunde * 1.3 : End Function
Dim rMeetT, rMeetB, rMeetK, rMeetH, rMeetR : rMeetT = 0
' De meester (fout 0): elke bal die bij de flippers komt gaat meteen goed gericht weg, op rMis van de keren na.
' Zo komen alle branden, multiballs en de finale langs met echte ballen op de echte banen.
Dim rMis, rVoor, rLaat(3000) : rMis = 0.04 : rVoor = ""
Sub MeesterTik
  Dim b, k, s, a, v
  For Each b In GetBalls
    If b.Y > 1690 And b.Y < 1850 And b.X > 200 And b.X < 690 And b.VelY > 0 Then
      If rLaat(b.ID) < GameTime Then
        rLaat(b.ID) = GameTime + 900
        If Rnd >= rMis Then
          k = 2 : If b.X < 444 Then k = 1
          If k = 1 Then b.X = 354 Else b.X = 534
          b.Y = 1733 : b.Z = 25 : s = RobotWens(k)
          a = (RobotRicht(b, k, s) + Rnd - 0.5) * 0.0174533 : v = 46 + Rnd * 8
          b.VelX = v * Sin(a) * (3 - 2 * k) : b.VelY = -v * Cos(a) : b.VelZ = 0
          MikLog : rMik = "MIK " & Pak(Array("", "L", "R"), k) & s & " van " & rLaatst(1) & " >"
          SchuifBanen (k = 1)
        End If
      End If
    End If
  Next
End Sub
Sub RobotTik
  Dim b, k, d, h, w, a, los, nood, mis, vt, z
  If rAantal = 0 Then
    rAantal = 3 : If IsNumeric(proefKeuze) Then rAantal = CInt(proefKeuze)
    rKunde = 2 : On Error Resume Next
    If CStr(GetCustomParam(3)) <> "" Then rKunde = CDbl(GetCustomParam(3))
    If CStr(GetCustomParam(5)) <> "" Then rMis = CDbl(GetCustomParam(5))
    rVoor = CStr(GetCustomParam(6))
    On Error Goto 0
    rDoel(1) = 3 : rDoel(2) = 3
  End If
  If toestand = T_WACHT Then
    If GameTime > 1500 And GameTime > rRust Then
      If rSpel >= rAantal Then Debug.Print "ROBOT klaar" : QuitPlayer 2 : rRust = GameTime + 99999 : Exit Sub
      rSpel = rSpel + 1 : rRust = GameTime + 2000
      StartKnop
      ' beginstand voor een gerichte test: brand3, verlies3, slot, finale, finaleweg
      If Left(rVoor, 5) = "brand" Then pVolgende(1) = CInt(Right(rVoor, 1))
      If Left(rVoor, 7) = "verlies" Then pVolgende(1) = CInt(Right(rVoor, 1))
      If Left(rVoor, 6) = "finale" Then
        For k = 1 To 5 : pKlaar(1, k) = True : Next
      End If
    End If
    Exit Sub
  End If
  If toestand = T_NAAM And GameTime > rRust Then ' tikt PIN in met de flipperknoppen en start
    rRust = GameTime + 60
    If Mid(Letters_, naamLetter, 1) = Mid("PIN", Len(naamTekst) + 1, 1) Then NaamKnop "kies" Else NaamKnop "rechts"
    If toestand <> T_NAAM Then Log_ "NAAM " & naamTekst
  End If
  If toestand <> T_SPEL Then linksIn = False : rechtsIn = False : Exit Sub
  If rVoor = "vier" And spelers < 4 And GameTime > rRust Then StartKnop : rRust = GameTime + 400
  If rVoor = "naam" And score(1) < 50000000 Then score(1) = 50000000 : rMis = 1
  If rVoor = "tilt" And afgeschoten And Not gekanteld And GameTime > rRust Then rRust = GameTime + 200 : Duw 90, 1 : If tiltMeter = 0 Then Log_ "PAS OP " & tiltWaarschuwing
  ' afschieten met de echte veer
  If Not afgeschoten And teSchieten = 0 Then
    If rVeer = 0 Then
      Set b = BaanBal
      If Not b Is Nothing Then
        If b.Y > 2000 And Abs(b.VelY) < 0.3 Then
          rVeer = GameTime + 350 + Rnd * 900 : linksIn = (Rnd < 0.2) : Plunger.PullBack
        End If
      End If
    ElseIf GameTime > rVeer Then
      Plunger.Fire : rVeer = GameTime + 6000
    End If
  Else
    If rVeer > 0 Then rVeer = 0 : linksIn = False
  End If
  If gekanteld Then Exit Sub
  If rKunde = 0 Then MeesterTik : Exit Sub
  If rMeetT > 0 And GameTime > rMeetT Then
    rMeetT = 0
    Log_ "HOEK voorspeld " & Int(rMeetH) & " nodig " & Int(rMeetR) & " werd " & Int(Atn(rMeetB.VelX * (3 - 2 * rMeetK) / (0.01 - rMeetB.VelY)) * 57.3) & " v" & Int(rMeetB.VelX) & "," & Int(rMeetB.VelY) & " op " & Int(rMeetB.X) & "/" & Int(rMeetB.Y)
  End If
  For k = 1 To 2
    If rFlipT(k) > 0 Then
      If GameTime > rFlipT(k) Then
        rFlipT(k) = 0 : rBezig(k) = False
        If k = 1 Then FlipL False Else FlipR False
      End If
    Else
      los = True
      For Each b In GetBalls
        h = 999
        If b.Y > 1700 And b.Y < 1712 And b.VelY > 0 And b.X < 500 And b.X > 388 And k = 1 Then rDoor = " val x" & Int(b.X) & " v" & Int(b.VelX) & "," & Int(b.VelY) & " na " & rLaatst(1)
        If b.Y > 1650 And b.Y < 1880 And b.X < 860 Then h = FlipH(b, k) : d = FlipD(b, k)
        If h < 70 And d > 5 And d < 125 Then
          los = False
          If Not rBezig(k) Then ' nieuw doel, met een menselijke fout
            rBezig(k) = True : rDoel(k) = RobotWens(k) : rWilD(k) = RobotFout
          End If
          a = RobotHoek(b, k, d, h) - rWilD(k)
          nood = False : mis = a - RobotRicht(b, k, rDoel(k)) : vt = b.VelY * 0.5075 + b.VelX * 0.8616 * (3 - 2 * k)
          If h < 50 And mis > 3 Then ' te laat voor dit doel: het eerstvolgende dat nog kan
            z = 99
            For w = 1 To 7
              If RobotKan(k, w) Then If RobotRicht(b, k, w) >= a - 1 And RobotRicht(b, k, w) < z Then z = RobotRicht(b, k, w) : rDoel(k) = w
            Next
            mis = a - RobotRicht(b, k, rDoel(k))
          End If
          If d > 104 And vt > 0 Then nood = True
          If h < 50 And h > 20 And vt > -2 And ((mis >= 0 And mis < 3) Or nood) Then
            rFlipT(k) = GameTime + 160 + Rnd * 60 : rSloeg = GameTime : MikLog : rMik = "MIK " & Pak(Array("", "L", "R"), k) & rDoel(k) & " w" & Int(rWilD(k)) & " d" & Int(d) & " h" & Int(h) & " v" & Int(b.VelX) & "," & Int(b.VelY) & " van " & rLaatst(1) & " >" : rDoor = "" : rMeetT = GameTime + 70 : Set rMeetB = b : rMeetK = k : rMeetH = a + rWilD(k) : rMeetR = RobotRicht(b, k, rDoel(k))
            If k = 1 Then FlipL True Else FlipR True
            SchuifBanen (k = 1)
            Exit For
          End If
        End If
      Next
      If los Then rBezig(k) = False
    End If
  Next
End Sub

' ---------- foto: zet de kast in een bepaalde stand ----------
Dim fotoStap : fotoStap = 0
Sub FotoTik
  If GameTime < 700 Then Exit Sub
  If fotoStap = 0 Then
    fotoStap = 1 : StartKnop
  ElseIf fotoStap = 1 And BaanBalLigt Then
    fotoStap = 2 : afgeschoten = True : skillBaan = 0 : reddingTot = GameTime + 9000
    score(1) = 23456780 : pTank(1) = 60 : baan(1) = True : baan(3) = True : bonusX = 3
    pLetter(1, 1) = True : pLetter(1, 4) = True : pKlaar(1, 1) = True : pKlaar(1, 3) = True : hitte = 3.2
    Dim b : Set b = BaanBal : b.X = 300 : b.Y = 1180 : b.VelX = 6 : b.VelY = -10
    Select Case proefKeuze
      Case "brand" : pVolgende(1) = 1 : StartBrand : vlam(1) = 3 : vlam(2) = 2 : vlam(4) = 3
      Case "blussen" : StartBlussen
      Case "uitslaand" : SlotenGelijk 3 : StartUitslaand
      Case "inferno" : StartInferno
      Case "jackpot" : StartBlussen : keer = 2 : Jackpot 2000000 : showTot = 0
      Case "slot" : SlotenGelijk 2 : pSlot(1) = 2 : Val1.IsDropped = True : Val2.IsDropped = True : Val3.IsDropped = True
      Case "gered" : Gered : showTot = 0
    End Select
  End If
End Sub
Function BaanBalLigt
  Dim b : Set b = BaanBal : BaanBalLigt = False
  If Not b Is Nothing Then BaanBalLigt = (b.Y > 1990 And Abs(b.VelY) < 0.5)
End Function
