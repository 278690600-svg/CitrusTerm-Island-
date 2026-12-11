; SPDX-License-Identifier: Apache-2.0
;
; Seed the app language from the installer language on a brand-new install.
; Existing settings are never touched, so upgrades keep the user's choice.
;
; $LANGUAGE is the LCID selected on the NSIS language page:
;   2052 = Simplified Chinese, 1028 = Traditional Chinese,
;   1041 = Japanese, 1033 = English.

!macro customInstall
  ${IfNot} ${FileExists} "$APPDATA\${PRODUCT_NAME}\settings.json"
    ${If} $LANGUAGE == 2052
      StrCpy $R9 "zh-CN"
    ${ElseIf} $LANGUAGE == 1028
      StrCpy $R9 "zh-TW"
    ${ElseIf} $LANGUAGE == 1041
      StrCpy $R9 "ja"
    ${Else}
      StrCpy $R9 "en"
    ${EndIf}

    CreateDirectory "$APPDATA\${PRODUCT_NAME}"
    FileOpen $R8 "$APPDATA\${PRODUCT_NAME}\settings.json" w
    FileWrite $R8 '{ "language": "$R9" }'
    FileClose $R8
  ${EndIf}
!macroend
