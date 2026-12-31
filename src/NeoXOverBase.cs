// Copyright (c) 2026 proelio57. License: CC BY-NC-SA 4.0 (noncommercial, share alike), see LICENSE.
// Adds "Simagic Neo X (via base)" to SimHub. Uses SimHub's own base driver with the Neo X wheel id.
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
    public class NeoXBaseManager : SimagicOverBaseManager
    {
        public const int Leds = 41;
        public const int StripLeds = 9;

        protected override int WheelPid { get { return 0x0808; } }
        protected override int LedCount { get { return Leds; } }

        protected override IPhysicalMapper CreateMap()
        {
            var m = new List<IMap>();
            for (int i = 0; i < 8; i++) m.Add(new ButtonGroupMap(i, 1));      // raw 0-7
            m.Add(new LedRangeMap(0, StripLeds));                             // raw 8-16
            // args: ring colour, LED count, encoder index in the heartbeat, colour of the selected position
            m.Add(new ButtonEncoderPositionGroupMap(9, 12, 1, 11));           // raw 17-28
            m.Add(new ButtonEncoderPositionGroupMap(8, 12, 0, 10));           // raw 29-40
            return new PhysicalMapper(m.ToArray());
        }
    }

    public class NeoXBaseSettings : SimagicOverBaseSettings<NeoXBaseManager>
    {
        public NeoXBaseSettings(string name, Color[] buttonColors)
            : base(name, NeoXBaseManager.StripLeds, buttonColors, NeoXBaseManager.Leds) { }
    }

    public class NeoXRegistry : IDeviceDescriptorsRegistry
    {
        public const string Name = "Simagic Neo X (via base)";

        public IEnumerable<DeviceDescriptor> GetDevices()
        {
            // outer buttons orange, inner buttons and encoder rings purple, selected position gold
            Color o = DefaultColors.Orange, p = DefaultColors.Purple, g = DefaultColors.Gold;
            var colors = new[] { p, o, p, o, o, p, o, p, /* rings */ p, p, /* selected */ g, g };
            yield return new DeviceDescriptor
            {
                DeviceTypeID = "6F0E2B1C-5C7B-4F0B-9B53-2056E0B0A5E1",   // also in install.ps1
                MaximumInstances = 1,
                Name = Name,
                Brand = Brands.BrandSimagic,
                Factory = () => new LedModuleDevice(new NeoXBaseSettings(Name, colors)
                    .SetLedSplit(new LedSplit(NeoXBaseManager.StripLeds))
                    .SetDefaultButtonsColorEditorType(typeof(DefaultColorsEditorSimProMark300)))
            };
        }
    }
}
