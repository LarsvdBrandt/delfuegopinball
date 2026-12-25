' ============================== onderdelen op het speelveld ==============================
Dim laatsteTeken : laatsteTeken = 0     ' laatste keer dat een schakelaar iets zag
Sub Teken : laatsteTeken = GameTime : End Sub
Sub Zag(n)
  laatsteTeken = GameTime
  If proefStand > 0 Then ProefZag n
End Sub

' ---------- buitenbanen en hellingen ----------
Sub swOrbitL_Hit : Zag "orbL" & Sgn(ActiveBall.VelY) : If ActiveBall.VelY < -2 Then Schot 1
End Sub
Sub swOrbitR_Hit : Zag "orbR" & Sgn(ActiveBall.VelY) : If ActiveBall.VelY < -2 Then Schot 5
End Sub
Sub swSlangIn_Hit : Zag "slIn" & Sgn(ActiveBall.VelY) : If ActiveBall.VelY < 0 Then Klank "helling", 0.5, 236, 812
End Sub
Sub swHydrantIn_Hit : Zag "hyIn" & Sgn(ActiveBall.VelY) : If ActiveBall.VelY < 0 Then Klank "helling", 0.5, 668, 800
End Sub
Sub swSlang_Hit : Zag "SLANG" : Klank "draad", 0.5, 111, 464 : Schot 2 : End Sub
Sub swHydrant_Hit : Zag "HYDRANT" : Klank "draad", 0.5, 540, 465 : Schot 4 : End Sub
Sub Spinner_Spin
  Zag "sp" : Klank "spinner", 0.35, 62, 806
  Punten 7500 : Water 1 : Koel
End Sub

' ---------- in- en uitlanes ----------
Sub swInL_Hit : InLaan 1 : End Sub
Sub swInR_Hit : InLaan 2 : End Sub
Sub InLaan(k)
  Zag "in" & k : If ActiveBall.VelY < 0 Then Exit Sub
  Punten 10000 : laanTot(k) = GameTime + 600 : Fx "fx_laan", 0.4
End Sub
Dim laanTot(2)
Sub swUitL_Hit
  Zag "uitL" : If ActiveBall.VelY < 0 Then Exit Sub
  Punten 50000
  If (pNood(sp) Or noodNa > GameTime) And Not gekanteld And toestand = T_SPEL Then Nooduitgang.Enabled = True Else Fx "fx_uitlaan", 0.7
End Sub
Sub swUitR_Hit
  Zag "uitR" : If ActiveBall.VelY < 0 Then Exit Sub
  Punten 50000 : Fx "fx_uitlaan", 0.7
End Sub
Sub Nooduitgang_Hit
  Zag "nood"
  If pNood(sp) Then pNood(sp) = False : noodNa = GameTime + 2500
  Toon "NOODUITGANG", "TERUG IN HET SPEL", "bijl", 1300, 3
  Straks 250, "NoodSchop", 0
End Sub
Sub NoodSchop(n)
  Nooduitgang.Kick Rnd * 2 - 1, 34 + Rnd * 5
  Nooduitgang.Enabled = False
  Klank "schop", 1, 57, 1735 : Flits flLinks, 300 : Fx "fx_sis", 0.6
  Log_ "nooduitgang"
End Sub

' ---------- B-L-U-S ----------
Sub swBlus1_Hit : BlusBaan 1 : End Sub
Sub swBlus2_Hit : BlusBaan 2 : End Sub
Sub swBlus3_Hit : BlusBaan 3 : End Sub
Sub swBlus4_Hit : BlusBaan 4 : End Sub
Sub BlusBaan(i)
  Dim j, vol
  Zag Pak(Array("", "B", "L", "U", "S"), i)
  If gekanteld Or toestand <> T_SPEL Then Exit Sub
  Klank "rollover", 0.4, 489 + (i - 1) * 68, 218
  Punten 10000
  If skillBaan > 0 Then
    If skillBaan = i Then
      Punten 1000000 : Toon "SKILL SHOT", "1 MILJOEN", "kraan", 1800, 5 : Fx "fx_skill", 1 : LichtShow 3, 900 : Log_ "skill shot"
    End If
    skillBaan = 0
  End If
  If Not baan(i) Then Fx "fx_letter", 0.6
  baan(i) = True : vol = True
  For j = 1 To 4 : If Not baan(j) Then vol = False
  Next
  If vol Then
    For j = 1 To 4 : baan(j) = False : Next
    bonusX = Klem(bonusX + 1, 1, 6)
    Punten 250000 : Toon "BLUS", "BONUS " & bonusX & "X", "druppel", 1500, 4 : Fx "fx_letters", 0.9
    Log_ "BLUS bonus x" & bonusX
  End If
End Sub
Sub SchuifBanen(links)
  Dim t
  If toestand <> T_SPEL Or gekanteld Then Exit Sub
  If links Then
    t = baan(1) : baan(1) = baan(2) : baan(2) = baan(3) : baan(3) = baan(4) : baan(4) = t
  Else
    t = baan(4) : baan(4) = baan(3) : baan(3) = baan(2) : baan(2) = baan(1) : baan(1) = t
  End If
End Sub

' ---------- bumpers ----------
Sub Bumper1_Hit : Bump 1 : End Sub
Sub Bumper2_Hit : Bump 2 : End Sub
Sub Bumper3_Hit : Bump 3 : End Sub
Dim bumpTot(3)
Sub Bump(i)
  Dim t
  Zag "b" & i
  If gekanteld Or toestand <> T_SPEL Then Exit Sub
  Klank "bumper" & i, 0.9, Pak(Array(0, 536, 682, 616), i), Pak(Array(0, 370, 387, 520), i)
  bumpTot(i) = GameTime + 130
  t = Trap : hitte = Klem(hitte + 0.12, 0, 5.9)
  If Trap > t Then Toon "HITTE " & Trap, "MEER PUNTEN", "geest", 900, 1
  stBump = stBump + 1
  Punten 25000 + 5000 * Trap
  Koel
End Sub

' ---------- slingshots ----------
Sub SlingL_Slingshot : Sling 1 : End Sub
Sub SlingR_Slingshot : Sling 2 : End Sub
Sub Sling(k)
  Zag "sling" & k
  If gekanteld Or toestand <> T_SPEL Then Exit Sub
  Klank "sling" & k, 0.8, Pak(Array(0, 210, 678), k), 1560
  Punten 1110
  SlingBeeld k, 2
  Straks 40, "SlingTerug" & k, 1 : Straks 90, "SlingTerug" & k, 0
  If brand = 0 And multi = 0 Then KiesVolgende
End Sub
Sub SlingTerug1(n) : SlingBeeld 1, n : End Sub
Sub SlingTerug2(n) : SlingBeeld 2, n : End Sub
Sub SlingBeeld(k, n)
  If k = 1 Then
    rSlingL.Visible = (n = 0) : rSlingL1.Visible = (n = 1) : rSlingL2.Visible = (n = 2)
  Else
    rSlingR.Visible = (n = 0) : rSlingR1.Visible = (n = 1) : rSlingR2.Visible = (n = 2)
  End If
End Sub

' ---------- F-U-E-G-O ----------
Sub DoelF_Hit : DoelRaak 1 : End Sub
Sub DoelU_Hit : DoelRaak 2 : End Sub
Sub DoelE_Hit : DoelRaak 3 : End Sub
Sub DoelG_Hit : DoelRaak 4 : End Sub
Sub DoelO_Hit : DoelRaak 5 : End Sub
Dim doelTot(5)
Sub DoelRaak(i)
  Dim j, vol
  Zag Pak(Array("", "doelF", "doelU", "doelE", "doelG", "doelO"), i) : doelTot(i) = GameTime + 90
  Klank "doel", 0.8, ActiveBall.X, ActiveBall.Y
  If gekanteld Or toestand <> T_SPEL Then Exit Sub
  Punten 20000
  If Not pLetter(sp, i) Then Fx "fx_letter", 0.7
  pLetter(sp, i) = True : vol = True
  For j = 1 To 5 : If Not pLetter(sp, j) Then vol = False
  Next
  If vol Then
    For j = 1 To 5 : pLetter(sp, j) = False : Next
    pNood(sp) = True : brandKlaar = True
    Punten 500000
    If AllesGeblust Then
      Toon "FUEGO", "INFERNO KLAAR", "geest", 2000, 5
    Else
      Toon "FUEGO", "NOODUITGANG OPEN", "geest", 2000, 5
    End If
    Fx "fx_letters", 1 : LichtShow 1, 900 : Log_ "FUEGO"
  End If
End Sub

' ---------- D-E-L ----------
Sub Val1_Hit : Val1.IsDropped = True : ValRaak 1 : End Sub
Sub Val2_Hit : Val2.IsDropped = True : ValRaak 2 : End Sub
Sub Val3_Hit : Val3.IsDropped = True : ValRaak 3 : End Sub
Sub ValRaak(i)
  Zag Pak(Array("", "valD", "valE", "valL"), i) : Klank "valdoel", 0.9, 370, 704
  If gekanteld Or toestand <> T_SPEL Then Exit Sub
  Punten 40000
  If BankNeer Then
    Fx "fx_letters", 0.9
    KelderOpen
    If brand = 4 Then
      brandGot = 3 : Toon "KELDER", "SCHIET HEM IN", "hal", 1700, 4
    ElseIf multi = 0 Then
      Toon "KELDER OPEN", "BAL " & (pSlot(sp) + 1), "hal", 1700, 3
    End If
  Else
    Fx "fx_letter", 0.7
    If brand = 4 Then brandGot = Abs(CInt(Val1.IsDropped)) + Abs(CInt(Val2.IsDropped)) + Abs(CInt(Val3.IsDropped))
  End If
End Sub
Function BankNeer
  BankNeer = False
  If Val1.IsDropped Then If Val2.IsDropped Then If Val3.IsDropped Then BankNeer = True
End Function
Sub BankOmhoog(n)
  If KelderBezig Then Straks 400, "BankOmhoog", n : Exit Sub
  If Val1.IsDropped Or Val2.IsDropped Or Val3.IsDropped Then Klank "bank", 0.9, 370, 704
  Val1.IsDropped = False : Val2.IsDropped = False : Val3.IsDropped = False
  Kelder1.Enabled = False : Kelder2.Enabled = False : Kelder3.Enabled = False
End Sub
' Ligt er een losse bal achter de valdoelen? Dan nog even wachten.
Function KelderBezig
  Dim b : KelderBezig = (kelderVol > 0)
  For Each b In GetBalls
    If b.X > 295 And b.X < 446 And b.Y > 612 And b.Y < 738 Then KelderBezig = True
    If b.X > 342 And b.X < 398 And b.Y > 440 And b.Y <= 612 And (Abs(b.VelY) > 0.5 Or Not VastePlek(b.Y)) Then KelderBezig = True
  Next
End Function
Function VastePlek(y)
  VastePlek = (Abs(y - 474) < 6 And fysiekSlot > 0) Or (Abs(y - 530) < 6 And fysiekSlot > 1) Or (Abs(y - 586) < 6 And fysiekSlot > 2)
End Function

' ---------- de Kelder: slot voor drie ballen ----------
Function SlotKicker(ByVal i)
  Select Case i
    Case 1 : Set SlotKicker = Kelder1
    Case 2 : Set SlotKicker = Kelder2
    Case Else : Set SlotKicker = Kelder3
  End Select
End Function
Sub KelderOpen
  If fysiekSlot < 3 Then SlotKicker(fysiekSlot + 1).Enabled = True
End Sub
Sub Kelder1_Hit : KelderIn 1 : End Sub
Sub Kelder2_Hit : KelderIn 2 : End Sub
Sub Kelder3_Hit : KelderIn 3 : End Sub
Sub KelderIn(k)
  Dim wacht, n
  Zag "KELDER" : Klank "kuil", 0.9, 370, 530
  SlotKicker(k).Enabled = False
  kelderVol = kelderVol + 1
  If gekanteld Or toestand <> T_SPEL Then Straks 300, "KelderUit", k : Exit Sub
  wacht = 500
  If multi = 2 Then
    keer = Klem(keer * 2, 1, 4) : wacht = 700
    Toon "KELDER", "JACKPOT X" & keer, "hal", 1500, 5 : Fx "fx_super", 0.9 : Log_ "kelder jackpot x" & keer
  ElseIf brand = 4 Then
    BrandGewonnen : wacht = 1000
  ElseIf multi = 0 And brand = 0 Then
    n = pSlot(sp) + 1 : pSlot(sp) = n
    Punten 250000
    Log_ "slot " & n
    If n < 3 Then
      kelderVol = kelderVol - 1 : fysiekSlot = fysiekSlot + 1 : ballenVrij = ballenVrij - 1
      bankTerug = GameTime + 800
      Toon "BAL " & n & " VAST", "NOG " & (3 - n), "bal", 1800, 5 : Fx "fx_slot", 1 : LichtShow 1, 700
      Serveer 1, 8
      Exit Sub
    End If
    StartUitslaand
    Straks 1800, "KelderUit", k
    If fysiekSlot >= 2 Then Straks 2600, "KelderLos", 2
    If fysiekSlot >= 1 Then Straks 3400, "KelderLos", 1
    Exit Sub
  End If
  Straks wacht, "KelderUit", k
End Sub
Sub KelderUit(k)
  SlotKicker(k).Kick 180, 13 + Rnd * 3
  kelderVol = Klem(kelderVol - 1, 0, 3)
  Klank "schop", 0.9, 370, 586
  Straks 900, "KelderWeer", 0
End Sub
Sub KelderWeer(n)
  If BankNeer And bankTerug = 0 And toestand = T_SPEL Then KelderOpen
End Sub
' Vastgezette bal komt vrij
Sub KelderLos(k)
  If fysiekSlot < k Then Exit Sub
  fysiekSlot = k - 1 : ballenVrij = ballenVrij + 1
  SlotKicker(k).Kick 180, 13 + Rnd * 3
  Klank "schop", 0.9, 370, 586 : Flits flMidden, 300
  Straks 900, "KelderWeer", 0
End Sub
' Zorgt dat er evenveel ballen in de Kelder liggen als deze speler heeft vastgezet
Sub SlotenGelijk(n)
  Do While fysiekSlot < n
    fysiekSlot = fysiekSlot + 1
    SlotKicker(fysiekSlot).Enabled = True
    SlotKicker(fysiekSlot).CreateSizedBallWithMass BalMaat / 2, 1
    SlotKicker(fysiekSlot).Enabled = False
  Loop
  Do While fysiekSlot > n
    SlotKicker(fysiekSlot).DestroyBall
    fysiekSlot = fysiekSlot - 1
  Loop
End Sub

' ---------- de Vuurhaard ----------
Sub Haard_Hit
  Dim w
  Zag "HAARD" : Klank "kuil", 1, 512, 680
  haardVol = True : w = 300
  If toestand = T_SPEL And Not gekanteld Then w = Vuurhaard
  Straks w, "HaardWaarschuwing", 0
  Straks w + 350, "HaardUit", 0
End Sub
Sub HaardWaarschuwing(n) : Flits flHaard, 350 : Fx "fx_uitworp", 0.6 : End Sub
Sub HaardUit(n)
  Haard.Kick 177.2 + Rnd * 0.8, 15 + Rnd * 3
  haardVol = False : laatsteTeken = GameTime
  Klank "schop", 1, 512, 680
End Sub

' ---------- zoeken naar een bal die stil ligt ----------
Dim zoekStap : zoekStap = 0
' Een bal die ergens boven de flippers vier seconden stil ligt krijgt een duw, ook als er meer ballen spelen
Sub BalStil
  Dim b
  For Each b In GetBalls
    If b.X > 872 Or b.Y > 1650 Or Abs(b.VelX) + Abs(b.VelY) > 1 Or (Abs(b.X - 512) < 30 And Abs(b.Y - 680) < 30) Or (b.X > 334 And b.X < 406 And b.Y < 612 And b.Y > 440) Then
      b.UserValue = 0
    Else
      b.UserValue = b.UserValue + 1
      If b.UserValue >= 8 Then b.UserValue = 4 : b.VelX = Rnd * 16 - 8 : b.VelY = Rnd * 14 - 10 : Klank "schop", 0.4, 512, 680 : Log_ "DUW x" & Int(b.X) & " y" & Int(b.Y)
    End If
  Next
End Sub
Sub BalZoeker
  Dim b, t
  If toestand = T_SPEL And afgeschoten Then BalStil
  If toestand <> T_SPEL Or Not afgeschoten Or haardVol Or kelderVol > 0 Or linksIn Or rechtsIn Then
    If laatsteTeken < GameTime - 4000 Then laatsteTeken = GameTime - 4000
    zoekStap = 0 : Exit Sub
  End If
  t = GameTime - laatsteTeken
  If t < 9000 Then zoekStap = 0 : Exit Sub
  If t > 9000 + zoekStap * 2500 Then
    zoekStap = zoekStap + 1
    For Each b In GetBalls
      If b.X < 872 And Abs(b.VelX) + Abs(b.VelY) < 1.5 And Not (b.X > 334 And b.X < 406 And b.Y < 600 And b.Y > 440) Then
        If zoekStap = 1 Then Log_ "ZOEK bal stil op x" & Int(b.X) & " y" & Int(b.Y) & " z" & Int(b.Z)
        b.VelX = (Rnd - 0.5) * 12 * zoekStap : b.VelY = (Rnd - 0.7) * 10 * zoekStap
        If zoekStap > 4 Then b.X = 902 : b.Y = 1900 : b.Z = 25 : autoNodig = autoNodig + 1
      End If
    Next
    If zoekStap = 2 And Not BankNeer Then Val1.IsDropped = True : Val2.IsDropped = True : Val3.IsDropped = True : KelderOpen : bankTerug = GameTime + 4000
    Klank "schop", 0.4, 512, 680
  End If
End Sub

' ---------- geluid bij aanraken ----------
Sub Metaal_Hit(i) : Tik_ "metaal" : End Sub
Sub Hout_Hit(i) : Tik_ "hout" : End Sub
Sub Rubbers_Hit(i) : Tik_ "rubber" : End Sub
Sub Palen_Hit(i) : Tik_ "rubber" : End Sub
Sub Tik_(naam)
  Dim v
  v = Sqr(ActiveBall.VelX * ActiveBall.VelX + ActiveBall.VelY * ActiveBall.VelY)
  If v > 3 Then Klank naam, Klem(v / 45, 0.04, 0.8), ActiveBall.X, ActiveBall.Y
End Sub
Sub FlipperL_Collide(p) : If p > 2 Then Klank "rubber", Klem(p / 30, 0.05, 0.7), ActiveBall.X, ActiveBall.Y
End Sub
Sub FlipperR_Collide(p) : If p > 2 Then Klank "rubber", Klem(p / 30, 0.05, 0.7), ActiveBall.X, ActiveBall.Y
End Sub
Sub PoortBaan_Hit : Klank "poort", 0.5, 892, 405 : End Sub
Sub PoortBoven_Hit : Klank "poort", 0.5, 455, 60 : End Sub
Sub OnBallBallCollision(b1, b2, v) : If v > 1 Then Klank "balbal", Klem(v / 25, 0.05, 1), b1.X, b1.Y
End Sub
