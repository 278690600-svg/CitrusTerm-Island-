' CitrusTerm Island launcher - opens the app without a console window
Option Explicit
Dim fso, shell, root, electron
Set fso = CreateObject("Scripting.FileSystemObject")
Set shell = CreateObject("WScript.Shell")
root = fso.GetParentFolderName(WScript.ScriptFullName)
electron = root & "\node_modules\electron\dist\electron.exe"

If Not fso.FileExists(electron) Then
  MsgBox "electron.exe not found. Please run: npm install", 16, "CitrusTerm Island"
  WScript.Quit 1
End If

shell.CurrentDirectory = root
shell.Run Chr(34) & electron & Chr(34) & " " & Chr(34) & root & Chr(34), 0, False
