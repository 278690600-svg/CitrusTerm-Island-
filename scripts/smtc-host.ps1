$ErrorActionPreference = "Stop"

$utf8 = New-Object System.Text.UTF8Encoding($false)
[Console]::InputEncoding = $utf8
[Console]::OutputEncoding = $utf8
$OutputEncoding = $utf8

Add-Type -AssemblyName System.Runtime.WindowsRuntime

$asTaskGeneric = ([System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object {
    $_.Name -eq 'AsTask' -and
    $_.GetParameters().Count -eq 1 -and
    $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1'
})[0]

function Await($WinRtTask, $ResultType, $TimeoutMs = -1) {
    $asTask = $asTaskGeneric.MakeGenericMethod($ResultType)
    $netTask = $asTask.Invoke($null, @($WinRtTask))
    if ($TimeoutMs -ge 0) {
        if (-not $netTask.Wait([int]$TimeoutMs)) { throw "WinRT operation timed out" }
    } else {
        $netTask.Wait(-1) | Out-Null
    }
    $netTask.Result
}

[Windows.Media.Control.GlobalSystemMediaTransportControlsSessionManager, Windows.Media.Control, ContentType = WindowsRuntime] | Out-Null
[Windows.Storage.Streams.IRandomAccessStreamWithContentType, Windows.Storage.Streams, ContentType = WindowsRuntime] | Out-Null

$hostToolsReady = $false
try {
    Add-Type -TypeDefinition @'
using System;
using System.Runtime.InteropServices;

public class IslandVolumeInfo
{
    public int Volume;
    public bool Muted;
}

public static class IslandAudio
{
    [ComImport, Guid("BCDE0395-E52F-467C-8E3D-C4579291692E")]
    private class MMDeviceEnumeratorComObject { }

    [ComImport, Guid("A95664D2-9614-4F35-A746-DE8DB63617E6"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
    private interface IMMDeviceEnumerator
    {
        int EnumAudioEndpoints(int dataFlow, int stateMask, out IntPtr devices);
        int GetDefaultAudioEndpoint(int dataFlow, int role, out IMMDevice device);
    }

    [ComImport, Guid("D666063F-1587-4E43-81F1-B948E807363F"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
    private interface IMMDevice
    {
        int Activate(ref Guid iid, int clsCtx, IntPtr activationParams, [MarshalAs(UnmanagedType.IUnknown)] out object iface);
    }

    [ComImport, Guid("5CDF2C82-841E-4546-9722-0CF74078229A"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
    private interface IAudioEndpointVolume
    {
        int NotImpl1();
        int NotImpl2();
        int GetChannelCount(out uint count);
        int SetMasterVolumeLevel(float level, Guid ctx);
        int SetMasterVolumeLevelScalar(float level, Guid ctx);
        int GetMasterVolumeLevel(out float level);
        int GetMasterVolumeLevelScalar(out float level);
        int SetChannelVolumeLevel(uint ch, float level, Guid ctx);
        int SetChannelVolumeLevelScalar(uint ch, float level, Guid ctx);
        int GetChannelVolumeLevel(uint ch, out float level);
        int GetChannelVolumeLevelScalar(uint ch, out float level);
        int SetMute([MarshalAs(UnmanagedType.Bool)] bool muted, Guid ctx);
        int GetMute([MarshalAs(UnmanagedType.Bool)] out bool muted);
    }

    private static IAudioEndpointVolume GetVolumeObject()
    {
        var enumerator = (IMMDeviceEnumerator)(new MMDeviceEnumeratorComObject());
        IMMDevice device;
        int hr = enumerator.GetDefaultAudioEndpoint(0, 1, out device);
        if (hr != 0) throw new COMException("GetDefaultAudioEndpoint", hr);
        Guid iid = typeof(IAudioEndpointVolume).GUID;
        object obj;
        hr = device.Activate(ref iid, 23, IntPtr.Zero, out obj);
        Marshal.ReleaseComObject(device);
        Marshal.ReleaseComObject(enumerator);
        if (hr != 0) throw new COMException("Activate", hr);
        return (IAudioEndpointVolume)obj;
    }

    private static IslandVolumeInfo Read(IAudioEndpointVolume vol)
    {
        float scalar;
        int hr = vol.GetMasterVolumeLevelScalar(out scalar);
        bool m;
        vol.GetMute(out m);
        if (hr != 0) throw new COMException("GetMasterVolumeLevelScalar", hr);
        var info = new IslandVolumeInfo();
        info.Volume = (int)Math.Round(scalar * 100);
        info.Muted = m;
        return info;
    }

    public static IslandVolumeInfo GetVolume()
    {
        var vol = GetVolumeObject();
        try { return Read(vol); }
        finally { Marshal.ReleaseComObject(vol); }
    }

    public static IslandVolumeInfo SetVolume(int percent)
    {
        var vol = GetVolumeObject();
        try
        {
            float scalar = Math.Max(0, Math.Min(100, percent)) / 100f;
            int hr = vol.SetMasterVolumeLevelScalar(scalar, Guid.Empty);
            if (hr != 0) throw new COMException("SetMasterVolumeLevelScalar", hr);
            bool m;
            vol.GetMute(out m);
            if (m) vol.SetMute(false, Guid.Empty);
            return Read(vol);
        }
        finally { Marshal.ReleaseComObject(vol); }
    }

    public static IslandVolumeInfo ToggleMute()
    {
        var vol = GetVolumeObject();
        try
        {
            bool m;
            vol.GetMute(out m);
            vol.SetMute(!m, Guid.Empty);
            return Read(vol);
        }
        finally { Marshal.ReleaseComObject(vol); }
    }
}

public static class IslandShell
{
    [DllImport("shell32.dll")]
    private static extern int SHQueryUserNotificationState(out int state);

    public static bool IsFullscreen()
    {
        int state;
        int hr = SHQueryUserNotificationState(out state);
        return hr == 0 && (state == 2 || state == 3 || state == 4);
    }
}

public static class IslandKeys
{
    [StructLayout(LayoutKind.Sequential)]
    private struct INPUT
    {
        public int type;
        public InputUnion u;
    }

    [StructLayout(LayoutKind.Explicit)]
    private struct InputUnion
    {
        [FieldOffset(0)] public MOUSEINPUT mi;
        [FieldOffset(0)] public KEYBDINPUT ki;
        [FieldOffset(0)] public HARDWAREINPUT hi;
    }

    [StructLayout(LayoutKind.Sequential)]
    private struct MOUSEINPUT
    {
        public int dx;
        public int dy;
        public uint mouseData;
        public uint dwFlags;
        public uint time;
        public IntPtr dwExtraInfo;
    }

    [StructLayout(LayoutKind.Sequential)]
    private struct KEYBDINPUT
    {
        public ushort wVk;
        public ushort wScan;
        public uint dwFlags;
        public uint time;
        public IntPtr dwExtraInfo;
    }

    [StructLayout(LayoutKind.Sequential)]
    private struct HARDWAREINPUT
    {
        public uint uMsg;
        public ushort wParamL;
        public ushort wParamH;
    }

    [DllImport("user32.dll", SetLastError = true)]
    private static extern uint SendInput(uint nInputs, INPUT[] pInputs, int cbSize);

    [DllImport("user32.dll")]
    private static extern void keybd_event(byte bVk, byte bScan, uint dwFlags, UIntPtr dwExtraInfo);

    public static int LastSendInputError = 0;

    [DllImport("user32.dll")]
    private static extern bool SetForegroundWindow(IntPtr hWnd);

    [DllImport("user32.dll")]
    private static extern void SwitchToThisWindow(IntPtr hWnd, bool fAltTab);

    [DllImport("user32.dll")]
    private static extern bool ShowWindow(IntPtr hWnd, int nCmdShow);

    public static bool Key(int vk, bool down, bool extended)
    {
        INPUT input = new INPUT();
        input.type = 1;
        input.u.ki.wVk = (ushort)vk;
        input.u.ki.wScan = 0;
        input.u.ki.dwFlags = (uint)((down ? 0 : 2) | (extended ? 1 : 0));
        input.u.ki.time = 0;
        input.u.ki.dwExtraInfo = IntPtr.Zero;
        INPUT[] inputs = new INPUT[] { input };
        if (SendInput(1, inputs, Marshal.SizeOf(typeof(INPUT))) == 1)
        {
            LastSendInputError = 0;
            return true;
        }
        LastSendInputError = Marshal.GetLastWin32Error();
        // Fallback for hosts where SendInput is blocked but legacy injection works.
        keybd_event((byte)vk, 0, input.u.ki.dwFlags, UIntPtr.Zero);
        return true;
    }

    public static bool Activate(IntPtr hwnd)
    {
        if (hwnd == IntPtr.Zero) return false;
        ShowWindow(hwnd, 9);
        if (SetForegroundWindow(hwnd)) return true;
        SwitchToThisWindow(hwnd, true);
        return true;
    }
}
'@
    $hostToolsReady = $true
} catch {
    $hostToolsReady = $false
}

try {
    $manager = Await ([Windows.Media.Control.GlobalSystemMediaTransportControlsSessionManager]::RequestAsync()) ([Windows.Media.Control.GlobalSystemMediaTransportControlsSessionManager])
} catch {
    @{ id = -1; fatal = $_.Exception.Message; available = $false } | ConvertTo-Json -Compress | ForEach-Object { [Console]::Out.WriteLine($_) }
    exit 1
}

function Get-MediaState {
    param($Session, [bool]$WantArt)

    if ($null -eq $Session) { return [ordered]@{ available = $false } }

    $result = [ordered]@{ available = $true }

    try {
        $playback = $Session.GetPlaybackInfo()
        $result.status = $playback.PlaybackStatus.ToString()
        $result.isPlaying = ($result.status -eq "Playing")
        $result.canPlayPause = [bool]$playback.Controls.IsPlayPauseToggleEnabled
        $result.canNext = [bool]$playback.Controls.IsNextEnabled
        $result.canPrev = [bool]$playback.Controls.IsPreviousEnabled
    } catch {
        $result.status = "Unknown"
        $result.isPlaying = $false
    }

    try {
        $timeline = $Session.GetTimelineProperties()
        $result.position = [math]::Round($timeline.Position.TotalSeconds, 2)
        $result.duration = [math]::Round(($timeline.EndTime - $timeline.StartTime).TotalSeconds, 2)
    } catch {
        $result.position = 0
        $result.duration = 0
    }

    try {
        $props = Await ($Session.TryGetMediaPropertiesAsync()) ([Windows.Media.Control.GlobalSystemMediaTransportControlsSessionMediaProperties]) -TimeoutMs 8000
        $result.title = $props.Title
        $result.artist = $props.Artist
        $result.album = $props.AlbumTitle

        if ($WantArt) {
            $result.art = $null
            if ($null -ne $props.Thumbnail) {
                try {
                    $stream = Await ($props.Thumbnail.OpenReadAsync()) ([Windows.Storage.Streams.IRandomAccessStreamWithContentType]) -TimeoutMs 3000
                    $asStreamMethod = [System.IO.WindowsRuntimeStreamExtensions].GetMethods() |
                        Where-Object { $_.Name -eq 'AsStreamForRead' -and $_.GetParameters().Count -eq 1 } |
                        Select-Object -First 1
                    $netStream = $asStreamMethod.Invoke($null, @($stream))
                    $ms = New-Object System.IO.MemoryStream
                    $netStream.CopyTo($ms)
                    $bytes = $ms.ToArray()

                    if ($bytes.Length -gt 0 -and $bytes.Length -lt 4000000) {
                        $mime = "image/jpeg"
                        if ($bytes.Length -gt 12) {
                            if ($bytes[0] -eq 0x89 -and $bytes[1] -eq 0x50) { $mime = "image/png" }
                            elseif ($bytes[0] -eq 0x47 -and $bytes[1] -eq 0x49) { $mime = "image/gif" }
                            elseif ($bytes[0] -eq 0xFF -and $bytes[1] -eq 0xD8) { $mime = "image/jpeg" }
                            elseif ($bytes[0] -eq 0x52 -and $bytes[1] -eq 0x49 -and $bytes[8] -eq 0x57) { $mime = "image/webp" }
                        }
                        $result.art = "data:$mime;base64," + [Convert]::ToBase64String($bytes)
                    }

                    $ms.Dispose()
                    $netStream.Dispose()
                } catch {
                    $result.art = $null
                }
            }
        }
    } catch {
        $result.title = ""
        $result.artist = ""
        $result.album = ""
        $result.art = $null
    }

    $result.app = $Session.SourceAppUserModelId
    return $result
}

function Send-Json($payload) {
    $json = $payload | ConvertTo-Json -Compress -Depth 5
    [Console]::Out.WriteLine($json)
    [Console]::Out.Flush()
}

$gpuNameCache = $null

function Get-NetTotals {
    $rx = 0.0
    $tx = 0.0
    try {
        foreach ($nic in [System.Net.NetworkInformation.NetworkInterface]::GetAllNetworkInterfaces()) {
            $type = $nic.NetworkInterfaceType
            if ($type -eq [System.Net.NetworkInformation.NetworkInterfaceType]::Loopback) { continue }
            if ($type -eq [System.Net.NetworkInformation.NetworkInterfaceType]::Tunnel) { continue }
            if ($nic.OperationalStatus -ne [System.Net.NetworkInformation.OperationalStatus]::Up) { continue }
            $stats = $nic.GetIPv4Statistics()
            $rx += [double]$stats.BytesReceived
            $tx += [double]$stats.BytesSent
        }
    } catch {}
    return @{ rx = $rx; tx = $tx }
}

function Get-GpuUsage {
    if (-not $script:gpuNameCache) {
        try {
            $script:gpuNameCache = Get-CimInstance -ClassName Win32_VideoController -ErrorAction SilentlyContinue |
                Select-Object -First 1 -ExpandProperty Name
        } catch {}
    }
    $util = 0.0
    try {
        $engine = @(Get-CimInstance -ClassName Win32_PerfFormattedData_GPUPerformanceCounters_GPUEngine -Filter "Name LIKE '%engtype_%'" -ErrorAction SilentlyContinue)
        $groups = @{}
        foreach ($item in $engine) {
            $name = [string]$item.Name
            $idx = $name.LastIndexOf('engtype_')
            if ($idx -lt 0) { continue }
            $type = $name.Substring($idx + 8)
            $value = 0.0
            [double]::TryParse([string]$item.UtilizationPercentage, [ref]$value) | Out-Null
            if (-not $groups.ContainsKey($type)) { $groups[$type] = 0.0 }
            $groups[$type] += $value
        }
        foreach ($key in $groups.Keys) {
            if ($groups[$key] -gt $util) { $util = $groups[$key] }
        }
    } catch {}
    return @{
        name = $(if ($script:gpuNameCache) { [string]$script:gpuNameCache } else { "GPU" })
        utilization = [int][math]::Min(100, [math]::Round($util))
    }
}

while ($true) {
    $line = [Console]::In.ReadLine()
    if ($null -eq $line) { break }
    $line = $line.Trim()
    if (-not $line) { continue }

    $request = $null
    try { $request = $line | ConvertFrom-Json } catch { continue }

    $action = if ($request.action) { [string]$request.action } else { "status" }
    if ($action -eq "quit") { break }

    $wantArt = $false
    if ($null -ne $request.wantArt) { $wantArt = [bool]$request.wantArt }

    $response = $null
    try {
        if ($action -eq "battery") {
            $battery = Get-CimInstance -ClassName Win32_Battery -ErrorAction SilentlyContinue | Select-Object -First 1
            if ($null -ne $battery) {
                $response = @{ battery = @{
                    present  = $true
                    percent  = [int]$battery.EstimatedChargeRemaining
                    charging = (@(6, 7, 8, 9) -contains [int]$battery.BatteryStatus)
                    plugged  = (@(2, 6, 7, 8, 9) -contains [int]$battery.BatteryStatus)
                } }
            } else {
                $response = @{ battery = @{ present = $false } }
            }
        } elseif ($action -eq "net") {
            $totals = Get-NetTotals
            $response = @{ net = @{ rx = $totals.rx; tx = $totals.tx } }
        } elseif ($action -eq "gpu") {
            $response = @{ gpu = Get-GpuUsage }
        } elseif ($action -eq "fullscreen") {
            if ($hostToolsReady) {
                $response = @{ fullscreen = [IslandShell]::IsFullscreen() }
            } else {
                $response = @{ fullscreen = $false }
            }
        } elseif ($action -eq "volume") {
            if (-not $hostToolsReady) { throw "audio module unavailable" }
            $info = [IslandAudio]::GetVolume()
            $response = @{ volume = $info.Volume; muted = $info.Muted }
        } elseif ($action -eq "volumeSet") {
            if (-not $hostToolsReady) { throw "audio module unavailable" }
            $percent = 0
            if ($null -ne $request.position) { $percent = [int]$request.position }
            $percent = [math]::Max(0, [math]::Min(100, $percent))
            $info = [IslandAudio]::SetVolume($percent)
            $response = @{ volume = $info.Volume; muted = $info.Muted }
        } elseif ($action -eq "volumeToggle") {
            if (-not $hostToolsReady) { throw "audio module unavailable" }
            $info = [IslandAudio]::ToggleMute()
            $response = @{ volume = $info.Volume; muted = $info.Muted }
        } elseif (@("keydown", "keyup", "keypress") -contains $action) {
            if (-not $hostToolsReady) { throw "key module unavailable" }
            $keys = @($request.keys)
            if ($keys.Count -eq 0) { throw "no keys" }
            $failed = $false
            if ($action -ne "keyup") {
                foreach ($key in $keys) {
                    if (-not [IslandKeys]::Key([int]$key.vk, $true, [bool]$key.extended)) { $failed = $true }
                }
            }
            if ($action -ne "keydown") {
                for ($i = $keys.Count - 1; $i -ge 0; $i--) {
                    if (-not [IslandKeys]::Key([int]$keys[$i].vk, $false, [bool]$keys[$i].extended)) { $failed = $true }
                }
            }
            $response = @{ ok = (-not $failed); sendInputError = [IslandKeys]::LastSendInputError }
        } elseif ($action -eq "activate") {
            if (-not $hostToolsReady) { throw "key module unavailable" }
            $procName = [string]$request.process
            $running = @(Get-Process -Name $procName -ErrorAction SilentlyContinue)
            if ($running.Count -eq 0) {
                $response = @{ ok = $false; error = "not-running" }
            } else {
                $target = $running | Where-Object { $_.MainWindowHandle -ne 0 } | Select-Object -First 1
                if ($null -eq $target) {
                    $response = @{ ok = $false; error = "no-window" }
                } else {
                    $activated = [IslandKeys]::Activate($target.MainWindowHandle)
                    $response = @{ ok = $activated; pid = $target.Id }
                }
            }
        } else {
            $session = $manager.GetCurrentSession()
            $state = Get-MediaState -Session $session -WantArt $wantArt

            if ($null -ne $session -and @("toggle", "next", "prev", "seek") -contains $action) {
                $commandOk = $false
                $position = 0.0
                if ($null -ne $request.position) { $position = [double]$request.position }
                try {
                    switch ($action) {
                        "toggle" {
                            if ($state.isPlaying) { $commandOk = [bool](Await ($session.TryPauseAsync()) ([bool])) }
                            else { $commandOk = [bool](Await ($session.TryPlayAsync()) ([bool])) }
                        }
                        "next" { $commandOk = [bool](Await ($session.TrySkipNextAsync()) ([bool])) }
                        "prev" { $commandOk = [bool](Await ($session.TrySkipPreviousAsync()) ([bool])) }
                        "seek" { $commandOk = [bool](Await ($session.TryChangePlaybackPositionAsync([long]($position * 10000000))) ([bool])) }
                    }
                } catch {
                    $commandOk = $false
                }
                $state["commandOk"] = $commandOk
            }

            $response = $state
        }
    } catch {
        $response = @{ available = $false; error = $_.Exception.Message }
    }

    if ($null -ne $request.id) { $response["id"] = $request.id }
    Send-Json $response
}

