' ============================== lampen ==============================
Dim lamp, giAan
Sub MaakLampen
  Dim o
  Set lamp = CreateObject("Scripting.Dictionary")
  For Each o In Inserts : Set lamp(o.Name) = o : o.State = 0 : Next
  For Each o In Flitslampen : o.State = 0 : Next
  For Each o In Bumperlampen : o.State = 1 : Next
End Sub
Sub L(naam, stand)
  With lamp(naam)
    If .State <> stand Then .State = stand
  End With
End Sub
' Eén waarde uit een rijtje. Niet Array(...)(i) schrijven: VPX 10.8 buiten Windows geeft dan geheugen door dat al weg is
Function Pak(ByVal a, ByVal i) : Pak = a(i) : End Function
Function JaNee(v) : If v Then JaNee = 1 Else JaNee = 0
End Function

Sub ZetGI(aan, kleur)
  Dim o
  giAan = aan
  For Each o In GI
    If aan = 1 Then o.Color = kleur
    o.State = aan
  Next
End Sub

' ---------- flitslampen: knipperen tot een tijdstip ----------
Dim flitsTot(6)
Function FlitsNr(ByVal o)
  Select Case o.Name
    Case "flLinks" : FlitsNr = 0
    Case "flRechts" : FlitsNr = 1
    Case "flMidden" : FlitsNr = 2
    Case "flHaard" : FlitsNr = 3
    Case "flSirene" : FlitsNr = 4
    Case "flOnder" : FlitsNr = 5
    Case Else : FlitsNr = 6
  End Select
End Function
Sub Flits(o, ms) : flitsTot(FlitsNr(o)) = GameTime + ms : End Sub
Sub FlitsBeeld
  Dim i, aan, o
  i = 0
  For Each o In Flitslampen
    i = FlitsNr(o)
    aan = 0 : If flitsTot(i) > GameTime Then If (GameTime \ 55) Mod 2 = 0 Then aan = 1
    If o.State <> aan Then
      o.State = aan
      If i = 0 Then fKoepelLinks.Visible = (aan = 1) : KoepelLinks.BlendDisableLighting = 0.1 + aan * 2
      If i = 1 Then fKoepelRechts.Visible = (aan = 1) : KoepelRechts.BlendDisableLighting = 0.1 + aan * 2
    End If
  Next
End Sub

' ---------- lichtshow: 1 = golf omhoog, 2 = draaien, 3 = knipperen, 0 = geen ----------
Dim showSoort, showTot
Sub LichtShow(soort, ms) : showSoort = soort : showTot = GameTime + ms : End Sub
Sub ShowBeeld(ByVal soort)
  Dim o, t, a
  t = GameTime / 1000
  For Each o In Inserts
    Select Case soort
      Case 1 : a = Sin(o.Y / 130 + t * 9) > 0.35
      Case 2 : a = Sin(Atn((o.Y - 1100.5) / (o.X - 444.5)) * 2 + t * 10 + Sgn(o.X - 444.5)) > 0.2
      Case 3 : a = ((GameTime \ 80) + (o.X + o.Y) \ 60) Mod 2 = 0
      Case 4 : a = Sin(Sqr((o.X - 444) * (o.X - 444) + (o.Y - 1392) * (o.Y - 1392)) / 90 - t * 6) > 0.1
      Case Else : a = Sin(o.X / 110 + t * 6) > 0.3
    End Select
    If o.State <> JaNee(a) Then o.State = JaNee(a)
  Next
End Sub

' ---------- stand van alle lampen, tien keer per seconde ----------
Dim vlamWas(5), blauwWas : blauwWas = False
Sub LampenBij
  Dim i, n, klaar, o, k
  FlitsBeeld
  For i = 1 To 3
    n = Array(0, 0, 0) : k = 0
    If toestand <> T_WACHT And Not gekanteld Then k = 0.12 + Trap * 0.12
    If bumpTot(i) > GameTime Then k = 2.2
    BumperDop(i).BlendDisableLighting = k
    o = JaNee(bumpTot(i) <= GameTime And Not gekanteld)
    If BumperLamp(i).State <> o Then BumperLamp(i).State = o
  Next
  If toestand = T_WACHT Or toestand = T_NAAM Or toestand = T_EIND Then
    ShowBeeld Pak(Array(1, 4, 5, 2, 3), (GameTime \ 6000) Mod 5)
    For i = 1 To 5 : VlamLamp i, 0 : Next
    Exit Sub
  End If
  For i = 1 To 5 : VlamLamp i, vlam(i) : Next
  If showTot > GameTime Then ShowBeeld showSoort : Exit Sub
  If gekanteld Then
    For Each o In Inserts : If o.State <> 0 Then o.State = 0
    Next
    Exit Sub
  End If
  ' vlammen en pijlen
  For i = 1 To 5
    n = 0 : If vlam(i) > 0 Then n = 2
    If geredTot > GameTime Then n = 1
    L "lv" & SchotNaam(i), n
    n = 0
    If vlam(i) > 0 Then n = 2
    If multi = 2 And (i = 2 Or i = 4) Then n = 2
    If superSkillTot > GameTime And i = 2 Then n = 2
    If comboTot > GameTime And (i = 2 Or i = 4) And i <> comboLaatst Then n = 2
    If i = 3 And (superKlaar Or (multi = 0 And brand = 0)) Then n = 2
    L "lp" & SchotNaam(i), n
  Next
  ' wat de Vuurhaard oplevert
  klaar = (multi = 0 And brand = 0)
  L "lBlussen", 2 * JaNee(superKlaar Or (klaar And pTank(sp) >= 100 And Not (AllesGeblust And brandKlaar)))
  L "lBrand", 2 * JaNee(klaar And brandKlaar And pTank(sp) < 100)
  L "lExtra", JaNee(extra(sp) > 0)
  L "lKluis", JaNee(klaar And Not brandKlaar And pTank(sp) < 100)
  ' D-E-L en de Kelder
  n = 0 : If brand = 4 Then n = 2
  L "lDel1", Keus(Val1.IsDropped, 1, n) : L "lDel2", Keus(Val2.IsDropped, 1, n) : L "lDel3", Keus(Val3.IsDropped, 1, n)
  For i = 1 To 3
    n = 0
    If multi = 2 Then
      n = 2
    ElseIf i <= pSlot(sp) Then
      n = 1
    ElseIf i = pSlot(sp) + 1 And BankNeer And klaar Then
      n = 2
    End If
    L "lSlot" & i, n
  Next
  L "lKelder", 2 * JaNee(multi = 2 Or (BankNeer And (brand = 4 Or klaar)))
  For i = 1 To 5 : L "lFuego" & i, JaNee(pLetter(sp, i)) : Next
  For i = 1 To 4
    n = JaNee(baan(i)) : If skillBaan = i Then n = 2
    L "lBlus" & i, n
  Next
  For i = 1 To 5
    n = JaNee(pTank(sp) >= i * 20) : If pTank(sp) >= 100 Then n = 2
    L "lTank" & i, n
  Next
  For i = 1 To 5
    n = JaNee(pKlaar(sp, i))
    If brand = i Or (klaar And brandKlaar And pVolgende(sp) = i And Not AllesGeblust) Then n = 2
    L "lMode" & i, n
  Next
  n = 0 : If multi = 3 Or (AllesGeblust And brandKlaar) Then n = 2
  L "lInferno", n
  For i = 2 To 6 : L "lBonus" & i, JaNee(bonusX >= i) : Next
  n = JaNee(extra(sp) > 0)
  If reddingTot > GameTime Then n = 1 : If reddingTot - GameTime < 4000 Then n = 2
  If Not afgeschoten Then n = 2
  L "lDoor", n
  n = JaNee(pNood(sp)) : If noodNa > GameTime Then n = 2
  L "lNood", n
  L "lUit", 0
  L "lInL", JaNee(laanTot(1) > GameTime) : L "lInR", JaNee(laanTot(2) > GameTime)
End Sub
Function Keus(v, a, b) : If v Then Keus = a Else Keus = b
End Function
Function BumperLamp(ByVal i)
  Select Case i
    Case 1 : Set BumperLamp = lBumper1
    Case 2 : Set BumperLamp = lBumper2
    Case Else : Set BumperLamp = lBumper3
  End Select
End Function
Function BumperDop(ByVal i)
  Select Case i
    Case 1 : Set BumperDop = dop1
    Case 2 : Set BumperDop = dop2
    Case Else : Set BumperDop = dop3
  End Select
End Function

' ---------- vlammen: de lamp kleurt mee en er staat echt vuur op het schot ----------
Sub VlamLamp(i, n)
  Dim o, blauw
  blauw = (geredTot > GameTime)
  If vlamWas(i) = n And blauw = blauwWas Then Exit Sub
  vlamWas(i) = n : If i = 5 Then blauwWas = blauw
  Set o = lamp("lv" & SchotNaam(i))
  If blauw Then
    o.Color = RGB(46, 168, 255)
  Else
    o.Color = Pak(Array(RGB(255, 106, 0), RGB(255, 170, 40), RGB(255, 100, 0), RGB(255, 26, 6)), n)
  End If
  o.BlinkInterval = Pak(Array(200, 200, 130, 70), n)
  VuurKlein(i).Visible = (n > 0) : VuurGroot(i).Visible = (n > 1)
  VuurKlein(i).Opacity = 100 : VuurGroot(i).Opacity = Pak(Array(0, 0, 65, 100), n)
End Sub
Function VuurKlein(ByVal i)
  Select Case i
    Case 1 : Set VuurKlein = vkLadder
    Case 2 : Set VuurKlein = vkSlang
    Case 3 : Set VuurKlein = vkHaard
    Case 4 : Set VuurKlein = vkHydrant
    Case Else : Set VuurKlein = vkSirene
  End Select
End Function
Function VuurGroot(ByVal i)
  Select Case i
    Case 1 : Set VuurGroot = vgLadder
    Case 2 : Set VuurGroot = vgSlang
    Case 3 : Set VuurGroot = vgHaard
    Case 4 : Set VuurGroot = vgHydrant
    Case Else : Set VuurGroot = vgSirene
  End Select
End Function

' ---------- vuurfilm ----------
Dim vuurNr : vuurNr = 0
Dim vuurNaam : vuurNaam = Array("vuur00", "vuur01", "vuur02", "vuur03", "vuur04", "vuur05", "vuur06", "vuur07", "vuur08", "vuur09", "vuur10", "vuur11")
Sub Vuurtik_Timer
  Dim o, i
  vuurNr = (vuurNr + 1) Mod 12
  i = vuurNr
  For Each o In Halvuur : o.ImageA = vuurNaam(i) : i = (i + 5) Mod 12 : Next
  For Each o In Haardvuur : o.ImageA = vuurNaam(i) : i = (i + 5) Mod 12 : Next
  For Each o In Schotvuur
    If o.Visible Then o.ImageA = vuurNaam(i)
    i = (i + 7) Mod 12
  Next
  If geredTot > GameTime Then i = 0 Else i = 100
  For Each o In Halvuur : o.Opacity = i : Next
  lHal.IntensityScale = (i / 100) * (0.75 + Rnd * 0.5)
End Sub

' ---------- bewegende onderdelen ----------
Dim zwaaiHoek : zwaaiHoek = 0
Sub Beweging
  Dim i, h, o, aan
  For i = 1 To 3
    Set o = ValModel(i) : h = 0 : If ValDoel(i).IsDropped Then h = -46
    If o.Z <> h Then
      If h < o.Z Then o.Z = Klem(o.Z - 16, h, 0) Else o.Z = Klem(o.Z + 10, -46, h)
    End If
  Next
  For i = 1 To 5
    h = 0 : If doelTot(i) > GameTime Then h = 3
    Set o = DoelModel(i)
    If i < 4 Then h = -h
    If o.TransX <> h Then o.TransX = h
  Next
  ' zwaailicht op de wagen en de sirene
  zwaaiHoek = (zwaaiHoek + 1) Mod 12
  aan = (superKlaar Or pTankVol) And zwaaiHoek < 6 And toestand = T_SPEL
  If fZwaai.Visible <> aan Then fZwaai.Visible = aan : Zwaailicht.BlendDisableLighting = Keus(aan, 3, 0.1)
  aan = (brand > 0 Or multi > 0) And zwaaiHoek >= 6 And toestand = T_SPEL
  If fSirene.Visible <> aan Then fSirene.Visible = aan : SireneKap.BlendDisableLighting = Keus(aan, 3, 0.1)
End Sub
Function pTankVol : pTankVol = (pTank(sp) >= 100) : End Function
Function ValModel(ByVal i)
  Select Case i
    Case 1 : Set ValModel = mVal1
    Case 2 : Set ValModel = mVal2
    Case Else : Set ValModel = mVal3
  End Select
End Function
Function ValDoel(ByVal i)
  Select Case i
    Case 1 : Set ValDoel = Val1
    Case 2 : Set ValDoel = Val2
    Case Else : Set ValDoel = Val3
  End Select
End Function
Function DoelModel(ByVal i)
  Select Case i
    Case 1 : Set DoelModel = mDoelF
    Case 2 : Set DoelModel = mDoelU
    Case 3 : Set DoelModel = mDoelE
    Case 4 : Set DoelModel = mDoelG
    Case Else : Set DoelModel = mDoelO
  End Select
End Function
