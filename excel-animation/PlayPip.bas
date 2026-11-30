Attribute VB_Name = "PlayPip"
' Loops the 8 frames on the Player sheet. Press Esc to stop.
Sub PlayPip()
    Dim i As Long, loops As Long, t As Single
    Sheets("Player").Activate
    For loops = 1 To 5
        For i = 1 To 8
            Sheets("Player").Range("BN1").Value = i
            DoEvents
            t = Timer
            Do While Timer < t + 0.12
                DoEvents
            Loop
        Next i
    Next loops
End Sub
