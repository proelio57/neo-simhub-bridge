// Copyright (c) 2026 proelio57. License: CC BY-NC-SA 4.0 (noncommercial, share alike), see LICENSE.
// Adds "Simagic GT Neo (via base)" to SimHub. Same base commands and heartbeat as the Neo X.
using System.Collections.Generic;
using System.Drawing;
using BA63Driver.Interfaces;
using BA63Driver.Mapper;
using SimHub.Plugins.Devices;
using SimHub.Plugins.Devices.Regisry;
using SimHub.Plugins.OutputPlugins.GraphicalDash.LedModules;
using SimHub.Plugins.OutputPlugins.GraphicalDash.UI;

namespace NeoXOverBase
{
    public class GTNeoBaseManager : SimagicOverBaseManager
    {
        public const int Leds = 73;          // two LED reports (41 + 32)
        public const int StripLeds = 15;

        protected override int WheelPid { get { return 0x0805; } }
        protected override int LedCount { get { return Leds; } }

        protected override IPhysicalMapper CreateMap()
        {
            var m = new List<IMap>();
            for (int i = 0; i < 10; i++) m.Add(new ButtonGroupMap(i, 1));     // raw 0-9
            // args: ring colour, LED count, encoder index in the heartbeat, colour of the selected position
            m.Add(new ButtonEncoderPositionGroupMap(10, 12, 1, 15));          // raw 10-21
            m.Add(new ButtonEncoderPositionGroupMap(11, 12, 0, 14));          // raw 22-33
            m.Add(new ButtonEncoderPositionGroupMap(12, 12, 2, 16));          // raw 34-45
            m.Add(new ButtonEncoderPositionGroupMap(13, 12, 3, 17));          // raw 46-57
            m.Add(new LedRangeMap(0, StripLeds));                             // raw 58-72
            return new PhysicalMapper(m.ToArray());
        }
    }

    public class GTNeoBaseSettings : SimagicOverBaseSettings<GTNeoBaseManager>
    {
        public GTNeoBaseSettings(string name, Color[] buttonColors)
            : base(name, GTNeoBaseManager.StripLeds, buttonColors, GTNeoBaseManager.Leds) { }
    }

    public class GTNeoRegistry : IDeviceDescriptorsRegistry
    {
        public const string Name = "Simagic GT Neo (via base)";

        public IEnumerable<DeviceDescriptor> GetDevices()
        {
            Color o = DefaultColors.Orange, p = DefaultColors.Purple, g = DefaultColors.Gold;
            var colors = new[] { o, p, p, p, o, o, p, p, p, o, /* rings */ p, p, p, p, /* selected */ g, g, g, g };
            yield return new DeviceDescriptor
            {
                DeviceTypeID = "B3D94A77-2E16-4C58-A0F4-2053E0B0A5E2",   // also in install.ps1
                MaximumInstances = 1,
                Name = Name,
                Brand = Brands.BrandSimagic,
                Factory = () => new LedModuleDevice(new GTNeoBaseSettings(Name, colors)
                    .SetLedSplit(new LedSplit(GTNeoBaseManager.StripLeds))
                    .SetDefaultButtonsColorEditorType(typeof(DefaultColorsEditorSimProGTNeo)))
            };
        }
    }
}
