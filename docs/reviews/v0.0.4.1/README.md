# Woodland Refinement · seed 42

Each pair shows v0.0.4 on the left and v0.0.4.1 on the right. These are
matching 3× Chromium browser crops with the default grid. The first pair
shows an unobstructed oak. The others show the stationary marker.

![Contact and projected shade](contact.png)
![Live oak fade](oak.png)
![Loblolly fade](loblolly.png)
![Longleaf fade](longleaf.png)
![Magnolia fade](magnolia.png)

All four crops matched their starting pixels after the marker was removed.
The foreground tree partly covers the magnolia base. Full root contact is
easiest to see on the oak and pines.

Using tools/measure.mjs on local Linux Chromium 158, median draw times
over 80 warm 1× pan samples changed from 7.6 to 5.9 ms on desktop and
3.7 to 2.9 ms in touch emulation. Median frame intervals stayed at 16.7 ms.
Single cold oak jumps varied from 59 to 83 ms on desktop and 23 to 26 ms
in emulation. Results depend on host load. No physical phone test.
