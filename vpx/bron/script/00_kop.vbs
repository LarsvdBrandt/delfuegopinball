' ============================================================================
'  DEL FUEGO - BLUS HET VUUR
'  Origineel ontwerp van Del Fuego Pinball, Weert (2026). Geen ROM nodig.
'  Script, beeld en geluid zijn zelf gemaakt. Zie LEESMIJ.txt.
' ============================================================================
Option Explicit
Randomize

Const cGameName = "DelFuegoBlus"   ' naam voor B2S en opgeslagen records
Const BalMaat = 50
Const MaxSpelers = 4

' ---------- instellingen (ook te wijzigen in het menu van Visual Pinball) ----------
Dim BallenPerSpel : BallenPerSpel = 3     ' 3 of 5
Dim MuziekSterk   : MuziekSterk = 0.6     ' 0 tot 1
Dim GeluidSterk   : GeluidSterk = 0.9     ' 0 tot 1
Dim FlexAan       : FlexAan = 1           ' 1 = extra scherm via FlexDMD, als dat er is

' ---------- stand van de kast ----------
Const T_WACHT = 0, T_SPEL = 1, T_BONUS = 2, T_NAAM = 3, T_EIND = 4
Dim toestand, spelers, sp, balNr, spelTeller
Dim score(4), extra(4)
Dim ballenVrij          ' ballen die niet in de Kelder vastliggen
Dim gekanteld, tiltMeter, tiltWaarschuwing, tiltRust
Dim teSchieten, autoNodig, autoRust     ' ballen die nog in de baan moeten
Dim reddingTot, reddingSoort, afgeschoten, balBegonnen
Dim linksIn, rechtsIn
Dim kast                ' True = kaststand, zonder kopkast in beeld

' ---------- per speler bewaard ----------
Dim pTank(4), pLetter(4, 5), pKlaar(4, 5), pVolgende(4), pNood(4), pSlot(4), pRonde(4), pExtraBrand(4), pExtraPunten(4), pGeblust(4)

' ---------- deze bal ----------
Dim hitte, vlam(5), baan(4), bonusX, brandKlaar
Dim stVlam, stRamp, stBump
Dim skillBaan, skillStart, superSkillTot
Dim comboTot, comboN, comboLaatst
Dim brand, brandTijd, brandGot, brandRaak(5), brandPlek     ' brand: 0 = geen, 1-5 = welke
Dim multi, keer, superKlaar, infernoTijd                     ' multi: 0 geen, 1 Blussen, 2 Uitslaande brand, 3 Inferno
Dim overslaan, noodNa, bankTerug, geredTot
Dim fysiekSlot, haardVol, kelderVol

Dim BrandNaam : BrandNaam = Array("", "KEUKEN", "ZOLDER", "WERKPLAATS", "KELDER", "SPEELHAL")
Dim BrandWens : BrandWens = Array("", "RAAK ALLE VIJF", "RAMPS OM EN OM", "BUMPERS EN SPINNER", "D-E-L EN DE KELDER", "VOLG HET VUUR")
Dim BrandLoon : BrandLoon = Array(0, 5000000, 6000000, 6000000, 7000000, 8000000)
Dim BrandDoel : BrandDoel = Array(0, 5, 4, 40, 4, 6)
Dim SchotNaam : SchotNaam = Array("", "Ladder", "Slang", "Haard", "Hydrant", "Sirene")
Dim BlusLetter : BlusLetter = Array("", "B", "L", "U", "S")

' ---------- uitgestelde opdrachten ----------
Dim sNaam(63), sTijd(63), sGetal(63)
Sub Straks(ms, naam, getal)
  Dim i
  For i = 0 To 63
    If sTijd(i) = 0 Then
      sNaam(i) = naam : sGetal(i) = getal : sTijd(i) = GameTime + ms + 1
      Exit Sub
    End If
  Next
End Sub
Sub Vergeet(naam)
  Dim i
  For i = 0 To 63
    If sTijd(i) > 0 And (naam = "" Or sNaam(i) = naam) Then sTijd(i) = 0
  Next
End Sub
Sub VoerUit
  Dim i, f
  For i = 0 To 63
    If sTijd(i) > 0 Then
      If sTijd(i) <= GameTime Then
        sTijd(i) = 0
        Set f = GetRef(sNaam(i))
        f (sGetal(i))
      End If
    End If
  Next
End Sub

Function Klem(v, a, b)
  Klem = v
  If v < a Then Klem = a
  If v > b Then Klem = b
End Function
Function Kies(n) : Kies = Int(Rnd * n) + 1 : End Function
' Getal met punten: 1.234.560
Function Punt(n)
  Dim s, u
  s = CStr(Int(n)) : u = ""
  Do While Len(s) > 3
    u = "." & Right(s, 3) & u : s = Left(s, Len(s) - 3)
  Loop
  Punt = s & u
End Function
Function Miljoen(n)
  If n >= 1000000 And Int(n / 1000000) * 1000000 = n Then
    Miljoen = Punt(n / 1000000) & " MILJOEN"
  Else
    Miljoen = Punt(n)
  End If
End Function
