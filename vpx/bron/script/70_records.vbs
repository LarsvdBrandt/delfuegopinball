' ============================== records ==============================
Dim rNaam(6), rScore(6)
Sub LeesRecords
  Dim i, s, namen, start
  namen = Array("", "DEL", "FUE", "GO ", "WRT", "112") : start = Array(0, 100000000, 60000000, 40000000, 25000000, 15000000)
  For i = 1 To 5
    rNaam(i) = namen(i) : rScore(i) = CDbl(start(i))
    s = LoadValue(cGameName, "naam" & i) : If s <> "" Then rNaam(i) = Left(s & "   ", 3)
    s = LoadValue(cGameName, "score" & i) : If s <> "" Then If IsNumeric(s) Then rScore(i) = CDbl(s)
    Log_ "RECORD " & i & " " & rNaam(i) & " " & rScore(i)
  Next
End Sub
Sub BewaarRecords
  Dim i
  For i = 1 To 5
    SaveValue cGameName, "naam" & i, rNaam(i)
    SaveValue cGameName, "score" & i, CStr(rScore(i))
  Next
End Sub

Const Letters_ = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789-*<"
Dim naamSpeler, naamTekst, naamLetter, naamTot
Sub VolgendeNaam(n)
  naamSpeler = naamSpeler + 1
  If naamSpeler > spelers Then lotStap = 0 : toestand = T_EIND : Loten 0 : Exit Sub
  If score(naamSpeler) <= rScore(5) Then VolgendeNaam 0 : Exit Sub
  toestand = T_NAAM : naamTekst = "" : naamLetter = 1 : naamTot = GameTime + 60000
  WisToon
  Fx "fx_extra", 0.9 : Muziek "muz_rust"
  If proefStand > 0 And rVoor <> "naam" Then naamTekst = "BOT" : NaamKlaar
End Sub
Sub NaamKnop(ByVal wat)
  If toestand <> T_NAAM Then Exit Sub
  tekenNu = True
  Select Case wat
    Case "links" : naamLetter = naamLetter - 1 : If naamLetter < 1 Then naamLetter = Len(Letters_)
    Case "rechts" : naamLetter = naamLetter + 1 : If naamLetter > Len(Letters_) Then naamLetter = 1
    Case "kies"
      Dim c : c = Mid(Letters_, naamLetter, 1)
      If c = "<" Then
        If Len(naamTekst) > 0 Then naamTekst = Left(naamTekst, Len(naamTekst) - 1)
      Else
        naamTekst = naamTekst & c
      End If
      Fx "fx_letter", 0.8
      If Len(naamTekst) >= 3 Then NaamKlaar
      Exit Sub
  End Select
  Fx "fx_tel", 0.5
End Sub
Sub NaamKlaar
  Dim i, j, plek
  plek = 0
  For i = 1 To 5
    If plek = 0 And score(naamSpeler) > rScore(i) Then plek = i
  Next
  If plek > 0 Then
    For j = 5 To plek + 1 Step -1 : rNaam(j) = rNaam(j - 1) : rScore(j) = rScore(j - 1) : Next
    rNaam(plek) = Left(naamTekst & "   ", 3) : rScore(plek) = score(naamSpeler)
    BewaarRecords
  End If
  toestand = T_EIND
  Toon rNaam(plek), Pak(Array("", "KAMPIOEN", "NUMMER 2", "NUMMER 3", "NUMMER 4", "NUMMER 5"), plek), "helm", 2200, 9
  Fx "fx_letters", 1 : Klop
  Straks 2300, "VolgendeNaam", 0
End Sub
Sub TekenNaam
  Dim s
  buf = PlaatVan("vuur" & (schermNr \ 2) Mod 6) : Vlak 0, 0, 127, 24, 0
  If spelers > 1 Then s = "SPELER " & naamSpeler & ": JOUW NAAM" Else s = "RECORD! JOUW NAAM"
  Midden s, 0, 128, 0, 0, kl(4)
  s = naamTekst
  If (GameTime \ 250) Mod 2 = 0 Then s = s & Mid(Letters_, naamLetter, 1) Else s = s & "-"
  s = Left(s & "---", 3)
  Midden s, 0, 128, 9, 2, kl(6)
  regelA = s : regelB = "JOUW NAAM"
  If GameTime > naamTot Then naamTekst = Left(naamTekst & "   ", 3) : NaamKlaar
End Sub
