' ============================== toetsen en knoppen ==============================
Sub Tafel_KeyDown(ByVal k)
  If k = PlungerKey Then Plunger.PullBack : Klank "veer", 0.6, 902, 2050
  If k = LeftFlipperKey Then
    linksIn = True
    If toestand = T_NAAM Then NaamKnop "links"
    If toestand = T_SPEL And Not gekanteld Then FlipL True : SchuifBanen True
  End If
  If k = RightFlipperKey Then
    rechtsIn = True
    If toestand = T_NAAM Then NaamKnop "rechts"
    If toestand = T_SPEL And Not gekanteld Then FlipR True : SchuifBanen False
  End If
  If k = StartGameKey Then If toestand = T_NAAM Then NaamKnop "kies" Else StartKnop
  If k = LeftMagnaSave Or k = RightMagnaSave Then
    ' De magneetknoppen schieten de bal af (handig zonder veer) en kiezen een letter
    If toestand = T_NAAM Then
      NaamKnop "kies"
    ElseIf toestand = T_SPEL And Not afgeschoten Then
      Magnaschot
    End If
  End If
  If k = AddCreditKey Or k = AddCreditKey2 Then
    Klank "munt", 0.9, 444, 2100 : Toon "VRIJ SPEL", "DRUK START", "bal", 1300, 1
  End If
  If k = LeftTiltKey Then Duw 90, 4
  If k = RightTiltKey Then Duw 270, 4
  If k = CenterTiltKey Then Duw 0, 5
  If k = MechanicalTilt Then KantelWaarschuwing
End Sub
Sub Tafel_KeyUp(ByVal k)
  If k = PlungerKey Then Plunger.Fire : Klank "schiet", 0.8, 902, 2050
  If k = LeftFlipperKey Then
    linksIn = False : If toestand = T_SPEL And Not gekanteld Then FlipL False
  End If
  If k = RightFlipperKey Then
    rechtsIn = False : If toestand = T_SPEL And Not gekanteld Then FlipR False
  End If
End Sub
Sub Magnaschot
  Dim b : Set b = BaanBal
  If b Is Nothing Then Exit Sub
  If b.Y > 1960 And Abs(b.VelY) < 1.5 Then b.VelY = -(50 + Rnd * 8) : Klank "schiet", 0.9, 902, 2050
End Sub
Sub FlipL(op)
  If op Then
    FlipperL.RotateToEnd : Klank "flipop", 0.8, 292, 1800
  Else
    FlipperL.RotateToStart : Klank "flipneer", 0.5, 292, 1800
  End If
End Sub
Sub FlipR(op)
  If op Then
    FlipperR.RotateToEnd : Klank "flipop", 0.8, 596, 1800
  Else
    FlipperR.RotateToStart : Klank "flipneer", 0.5, 596, 1800
  End If
End Sub
Sub FlippersUit
  FlipperL.RotateToStart : FlipperR.RotateToStart
End Sub

' ============================== klokken ==============================
Dim tikNr, beeldNr : tikNr = 0 : beeldNr = 0
Sub Tik_Timer
  tikNr = tikNr + 1
  VoerUit
  If proefStand > 0 Then ProefTik
  If tikNr Mod 5 = 0 Then BaanWacht : Klok
  If tikNr Mod 50 = 0 Then BalZoeker
End Sub
Sub Beeldtik_Timer
  beeldNr = beeldNr + 1
  Beweging
  SchermBij
  If beeldNr Mod 3 = 0 Then LampenBij : B2SBij
End Sub
