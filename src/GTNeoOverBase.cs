// Copyright (c) 2026 proelio57. License: CC BY-NC-SA 4.0 (noncommercial, share alike), see LICENSE.
// Adds "Simagic GT Neo (via base)" to SimHub. Same base commands and heartbeat as the Neo X,
// with wheel id 0x0805.
using System;
using System.Collections.Generic;
using System.Drawing;
using BA63Driver;
using BA63Driver.Interfaces;
using BA63Driver.Mapper;
using SimHub.Plugins.Devices;
using SimHub.Plugins.Devices.Regisry;
using SimHub.Plugins.OutputPlugins.GraphicalDash.LedModules;
using SimHub.Plugins.OutputPlugins.GraphicalDash.PSE;
using SimHub.Plugins.OutputPlugins.GraphicalDash.UI;

namespace NeoXOverBase
{
    public class GTNeoBaseManager : LedsGenericManager<ILedButtonsDriver>
    {
        public const int GTNeoPid = 2053;
        public const int Leds = 73;          // two LED reports (41 + 32)
        public const int StripLeds = 15;
        public const int Buttons = 18;       // 10 buttons, 4 rings, 4 selected-position colours
        public override int ForceRefreshDelaySeconds { get { return 2; } }
        // keep looking while the base is plugged in (the wheel may be attached later)
        public override int? ReConnectAttempts { get { return SimagicBaseWheelDriver.IsBaseConnected() ? (int?)null : 6; } }

        public static IPhysicalMapper Map()
        {
            var m = new List<IMap>();
            for (int i = 0; i < 10; i++) m.Add(new ButtonGroupMap(i, 1));    // raw 0-9
            // args: ring colour, LED count, encoder index in the heartbeat, colour of the selected position
            m.Add(new ButtonEncoderPositionGroupMap(10, 12, 1, 15));          // raw 10-21
            m.Add(new ButtonEncoderPositionGroupMap(11, 12, 0, 14));          // raw 22-33
            m.Add(new ButtonEncoderPositionGroupMap(12, 12, 2, 16));          // raw 34-45
            m.Add(new ButtonEncoderPositionGroupMap(13, 12, 3, 17));          // raw 46-57
            m.Add(new LedRangeMap(0, StripLeds));                             // raw 58-72
            return new PhysicalMapper(m.ToArray());
        }
        public override ILedButtonsDriver GetDriver() { return SimagicBaseWheelDriver.GetDevice(Map(), GTNeoPid, Leds); }
    }

    public class GTNeoBaseSettings : LedModuleSettings<GTNeoBaseManager>
    {
        public GTNeoBaseSettings(string name, Color[] buttons)
            : base(name, GTNeoBaseManager.StripLeds, GTNeoBaseManager.Buttons, -1, buttons, null, null, GTNeoBaseManager.Leds) { }

        protected override void DeviceDriver_BeforeDisplay(object sender, EventArgs e)
        {
            var enc = DeviceDriver.GetDriverInstance() as ISimagicEncoders;
            if (enc != null && !enc.UseAbsoluteEncodersLights) { enc.UseAbsoluteEncodersLights = true; enc.SettingsChanged(); }
            base.DeviceDriver_BeforeDisplay(sender, e);
        }
    }

    public class GTNeoRegistry : IDeviceDescriptorsRegistry
    {
        public const string Name = "Simagic GT Neo (via base)";
        public IEnumerable<DeviceDescriptor> GetDevices()
        {
            Color o = Color.FromArgb(255, 110, 0), p = Color.FromArgb(150, 0, 255), g = Color.FromArgb(255, 180, 0);
            yield return new DeviceDescriptor
            {
                DeviceTypeID = "B3D94A77-2E16-4C58-A0F4-2053E0B0A5E2",
                MaximumInstances = 1,
                Name = Name,
                Brand = Brands.BrandSimagic,
                Factory = () => new LedModuleDevice(new GTNeoBaseSettings(Name, new[] { o, p, p, p, o, o, p, p, p, o, p, p, p, p, g, g, g, g })
                    .SetLedSplit(new LedSplit(GTNeoBaseManager.StripLeds))
                    .SetDefaultButtonsColorEditorType(typeof(DefaultColorsEditorSimProGTNeo)))
            };
        }
    }
}
