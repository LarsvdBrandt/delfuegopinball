' ============================== geluid ==============================
Function LinksRechts(x)
  Dim t : t = Klem(x * 2 / 952 - 1, -1, 1)
  LinksRechts = Sgn(t) * Abs(t) ^ 1.6 * 0.85
End Function
Function VoorAchter(y)
  Dim t : t = Klem(y * 2 / 2162 - 1, -1, 1)
  VoorAchter = Sgn(t) * Abs(t) ^ 1.6 * 0.85
End Function
' Mechanisch geluid op een plek van de tafel
Sub Klank(naam, sterk, x, y)
  If GeluidSterk <= 0 Then Exit Sub
  PlaySound naam, 0, sterk * GeluidSterk, LinksRechts(x), 0.08, 0, 0, 1, VoorAchter(y)
End Sub
' Geluid uit de kopkast
Sub Fx(naam, sterk)
  If GeluidSterk > 0 Then PlaySound naam, 0, sterk * GeluidSterk
End Sub
Sub Klop : Klank "klopper", 1, 800, 100 : End Sub
Dim muziekNu : muziekNu = ""
Sub Muziek(naam)
  If naam = muziekNu Then Exit Sub
  If muziekNu <> "" Then StopSound muziekNu
  muziekNu = naam
  If naam <> "" And MuziekSterk > 0 Then PlaySound naam, -1, MuziekSterk
End Sub

' ---------- rollende ballen ----------
Dim rolAan(9)
Sub Rol_Timer
  Dim lijst, n, i, b, v, p
  lijst = GetBalls : n = UBound(lijst)
  For i = n + 1 To 9
    If rolAan(i) Then StopSound "rol" & i : rolAan(i) = False
  Next
  For i = 0 To n
    If i > 9 Then Exit For
    Set b = lijst(i)
    v = Sqr(b.VelX * b.VelX + b.VelY * b.VelY)
    If v > 1.2 Then
      p = 0 : If b.Z > 70 Then p = 9000          ' op een draadhelling klinkt het hoger
      rolAan(i) = True
      PlaySound "rol" & i, -1, Klem(v * v / 1500, 0.01, 0.55) * GeluidSterk, LinksRechts(b.X), 0, p + v * 260, 1, 0, VoorAchter(b.Y)
    ElseIf rolAan(i) Then
      StopSound "rol" & i : rolAan(i) = False
    End If
  Next
End Sub
Sub RolStop
  Dim i
  For i = 0 To 9 : If rolAan(i) Then StopSound "rol" & i : rolAan(i) = False
  Next
End Sub
