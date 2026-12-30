// Copyright (c) 2026 proelio57. License: CC BY-NC-SA 4.0 (noncommercial, share alike), see LICENSE.
// Everything the wheels have in common. Each wheel adds its own id, LED layout and registry entry.
using System;
using System.Drawing;
using System.Reflection;
using BA63Driver;
using BA63Driver.Interfaces;
using BA63Driver.Mapper;
using SimHub.Plugins.OutputPlugins.GraphicalDash.LedModules;
using SimHub.Plugins.OutputPlugins.GraphicalDash.PSE;

[assembly: AssemblyTitle("NeoXOverBase")]
[assembly: AssemblyVersion("1.1.0.0")]

namespace NeoXOverBase
{
    /// <summary>Drives one wheel through SimHub's own Simagic base driver.</summary>
    public abstract class SimagicOverBaseManager : LedsGenericManager<ILedButtonsDriver>
    {
        private const int AttemptsWithoutBase = 6;

        /// <summary>USB product id the wheel reports in its heartbeat.</summary>
        protected abstract int WheelPid { get; }
        protected abstract int LedCount { get; }
        /// <summary>Maps SimHub's strip, buttons and encoders to the raw LED order of the wheel.</summary>
        protected abstract IPhysicalMapper CreateMap();

        public override int ForceRefreshDelaySeconds { get { return 2; } }
        // keep looking while the base is plugged in (the wheel may be attached later)
        public override int? ReConnectAttempts { get { return SimagicBaseWheelDriver.IsBaseConnected() ? (int?)null : AttemptsWithoutBase; } }
        public override ILedButtonsDriver GetDriver() { return SimagicBaseWheelDriver.GetDevice(CreateMap(), WheelPid, LedCount); }
    }

    /// <summary>LED module that lets the encoder rings follow the absolute encoder position.</summary>
    public abstract class SimagicOverBaseSettings<TManager> : LedModuleSettings<TManager>
        where TManager : SimagicOverBaseManager, new()
    {
        protected SimagicOverBaseSettings(string name, int stripLeds, Color[] buttonColors, int rawLeds)
            : base(name, stripLeds, buttonColors.Length, -1, buttonColors, null, null, rawLeds) { }

        protected override void DeviceDriver_BeforeDisplay(object sender, EventArgs e)
        {
            var encoders = DeviceDriver.GetDriverInstance() as ISimagicEncoders;
            if (encoders != null && !encoders.UseAbsoluteEncodersLights)
            {
                encoders.UseAbsoluteEncodersLights = true;
                encoders.SettingsChanged();
            }
            base.DeviceDriver_BeforeDisplay(sender, e);
        }
    }

    internal static class DefaultColors
    {
        public static readonly Color Orange = Color.FromArgb(255, 110, 0);
        public static readonly Color Purple = Color.FromArgb(150, 0, 255);
        public static readonly Color Gold = Color.FromArgb(255, 180, 0);
    }
}
