// Copyright (c) 2026 proelio57. License: CC BY-NC-SA 4.0 (noncommercial, share alike), see LICENSE.
// Adds "Simagic Neo X (via base)" to SimHub. Uses SimHub's own base driver with the Neo X wheel id.
using System;
using System.Collections.Generic;
using System.Drawing;
using System.Reflection;
using BA63Driver;
using BA63Driver.Interfaces;
using BA63Driver.Mapper;
using SimHub.Plugins.Devices;
using SimHub.Plugins.Devices.Regisry;
using SimHub.Plugins.OutputPlugins.GraphicalDash.LedModules;
using SimHub.Plugins.OutputPlugins.GraphicalDash.PSE;
using SimHub.Plugins.OutputPlugins.GraphicalDash.UI;

[assembly: AssemblyTitle("NeoXOverBase")]
[assembly: AssemblyVersion("1.1.0.0")]

namespace NeoXOverBase
{
    public class NeoXBaseManager : LedsGenericManager<ILedButtonsDriver>
    {
        public const int NeoXPid = 2056;
        public const int Leds = 41;
        public override int ForceRefreshDelaySeconds { get { return 2; } }
        // keep looking while the base is plugged in (the wheel may be attached later)
        public override int? ReConnectAttempts { get { return SimagicBaseWheelDriver.IsBaseConnected() ? (int?)null : 6; } }

        public static IPhysicalMapper Map()
        {
            var m = new List<IMap>();
            for (int i = 0; i < 8; i++) m.Add(new ButtonGroupMap(i, 1));      // raw 0-7
            m.Add(new LedRangeMap(0, 9));                                     // raw 8-16
            m.Add(new ButtonEncoderPositionGroupMap(9, 12, 1, 11));           // raw 17-28
            m.Add(new ButtonEncoderPositionGroupMap(8, 12, 0, 10));           // raw 29-40
            return new PhysicalMapper(m.ToArray());
        }
        public override ILedButtonsDriver GetDriver() { return SimagicBaseWheelDriver.GetDevice(Map(), NeoXPid, Leds); }
    }

    public class NeoXBaseSettings : LedModuleSettings<NeoXBaseManager>
    {
        public NeoXBaseSettings(string name, Color[] buttons)
            : base(name, 9, 12, -1, buttons, null, null, NeoXBaseManager.Leds) { }

        protected override void DeviceDriver_BeforeDisplay(object sender, EventArgs e)
        {
            var enc = DeviceDriver.GetDriverInstance() as ISimagicEncoders;
            if (enc != null && !enc.UseAbsoluteEncodersLights) { enc.UseAbsoluteEncodersLights = true; enc.SettingsChanged(); }
            base.DeviceDriver_BeforeDisplay(sender, e);
        }
    }

    public class NeoXRegistry : IDeviceDescriptorsRegistry
    {
        public const string Name = "Simagic Neo X (via base)";
        public IEnumerable<DeviceDescriptor> GetDevices()
        {
            // outer buttons orange, inner buttons and encoder rings purple, selected position gold
            Color o = Color.FromArgb(255, 110, 0), p = Color.FromArgb(150, 0, 255), g = Color.FromArgb(255, 180, 0);
            yield return new DeviceDescriptor
            {
                DeviceTypeID = "6F0E2B1C-5C7B-4F0B-9B53-2056E0B0A5E1",
                MaximumInstances = 1,
                Name = Name,
                Brand = Brands.BrandSimagic,
                Factory = () => new LedModuleDevice(new NeoXBaseSettings(Name, new[] { p, o, p, o, o, p, o, p, p, p, g, g })
                    .SetLedSplit(new LedSplit(9))
                    .SetDefaultButtonsColorEditorType(typeof(DefaultColorsEditorSimProMark300)))
            };
        }
    }
}
