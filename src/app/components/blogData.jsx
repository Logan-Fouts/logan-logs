/* eslint-disable @next/next/no-img-element */
import React, { useEffect } from "react";
import Image from "next/image";
import {
  Camera,
  Layers,
  Zap,
  Hammer,
  Tv,
  Dumbbell,
  Calendar,
  Terminal,
  Eraser,
  Keyboard,
  Server,
  Computer,
  Github,
  Utensils,
  Book,
  Lightbulb,
  BarChart,
  Video
} from "lucide-react";
import Prism from "prismjs";
import "prismjs/themes/prism-tomorrow.css";
import "prismjs/components/prism-python";

const Heading = ({ size, children }) => {
  let content;
  switch (size) {
    case "h1":
      content = <h1 className="text-2xl font-bold mb-4">{children}</h1>;
      break;
    case "h2":
      content = <h2 className="text-xl font-bold mb-4">{children}</h2>;
      break;
    case "h3":
      content = <h3 className="text-lg font-semibold mb-2">{children}</h3>;
      break;
    default:
      content = (
        <h1 className="text-3xl text-red-600">Error invalid heading size!</h1>
      );
  }
  return content;
};

const CodeBlock = ({ code, language }) => {
  useEffect(() => {
    Prism.highlightAll();
  }, [code]);

  return (
    <pre className="p-2 rounded-md overflow-x-auto scrollbar-none">
      <code className={`language-${language}`}>{code}</code>
    </pre>
  );
};

export const posts = [
  {
    slug: "plink-hall-effect-midi-keyboard",
    title: "Plink: A Hall-Effect MIDI Keyboard on a Raspberry Pi Pico",
    date: "December 8, 2026",
    tagLine: "16 magnetic keys, velocity from timing, a looper, and a knob with too many modes",
    imgSrc: "/Plink/plink-render.jpg",
    imgDescription: "Render of Plink with its LEDs lit",
    summary: "Built a velocity-sensitive 16-key USB MIDI keyboard around a Raspberry Pi Pico and Hall-effect switches, with a custom KiCad PCB, per-key LEDs, a looper, and an experimental improviser that answers what you play.",
    content: (
      <div className="space-y-6 mb-10">
        <a href="https://github.com/Logan-Fouts/Plink">
          <h1 className="text-3xl font-bold mb-4 text-green-700 underline">
            Plink: A Hall-Effect MIDI Keyboard on a Raspberry Pi Pico
          </h1>
        </a>

        <p className="italic text-gray-600">
          Sixteen keys, a Pico, and way more knob modes than a sixteen key keyboard probably needs.
        </p>

        <section className="space-y-4">
          <Heading size="h2">What It Is</Heading>
          <p>
            Plink is a small USB MIDI keyboard. It has 16 keys with an LED for each one, two buttons for transposing, and a rotary encoder. Plug it in and it shows up as a MIDI device on Windows, macOS or Linux. No drivers.
          </p>
          <p>
            The keys are velocity sensitive, so a soft press plays a quiet note and a hard press plays a loud one. With normal key switches you only get on or off, so that meant doing something different with the switches.
          </p>

          <div className="my-4">
            <img
              src="/Plink/plink-assembled-top.jpg"
              alt="Assembled Plink keyboard with 16 green Hall-effect switches, a Raspberry Pi Pico, a column of LEDs and a rotary encoder"
              className="w-full rounded"
            />
            <p className="text-sm text-gray-600 mt-2">The v1.0 board in its case. Pico on the left, LEDs along the top, encoder and transpose buttons on the right.</p>
          </div>
        </section>

        <section className="space-y-4">
          <Heading size="h2">Magnets Instead of Contacts</Heading>
          <p>
            The keys are Hall-effect switches. There&apos;s a magnet in the stem, and under each switch is an SS49E linear Hall sensor. Nothing clicks closed. The sensor puts out a voltage that changes as the magnet gets closer, so the Pico can tell how far down a key is at any point in its travel.
          </p>
          <p>
            The Pico only has three ADC pins and there are 16 sensors. All of them go through a CD74HC4067, which is a 16 channel analog mux, into a single ADC pin. The firmware picks a channel, waits 10 µs, and reads it.
          </p>
          <p>
            That mostly worked. The problem was that pressing one key made the keys next to it look pressed too. The ADC&apos;s sample-and-hold capacitor was still holding charge from the last channel, so a pressed key bled into whatever got read next. The fix was to throw away the first reading after switching channels and average the next four. Now pressing one key moves one channel.
          </p>
        </section>

        <section className="space-y-4">
          <Heading size="h2">Velocity Is Just Timing</Heading>
          <p>
            Each raw reading gets turned into a position from 0 to 1000. When a key passes 20% of its travel a timer starts. When it gets to 70% the note fires, and however long that took becomes the velocity. If the key comes back up before it hits 70%, nothing plays.
          </p>
          <p>
            A 2 ms trip is velocity 127 and 80 ms is velocity 1. A straight line between those two feels bad, because pretty much every normal to hard press lands under 10 ms and they all get squished into the top 15 velocities. A log curve spreads them out, and that&apos;s closer to how loudness actually sounds to us anyway. There&apos;s also a knob mode that bends the curve softer or louder if you want.
          </p>
          <p>
            Every sensor and magnet is a little different, so each key calibrates itself. At power-up it reads each key 32 times and saves the average as that key&apos;s resting value. That&apos;s why you have to keep your hands off it when you plug it in. The fully pressed value gets learned while you play. If a key goes further than it expected, it updates, but only if two readings in a row agree. Otherwise one bad reading from a flaky solder joint would stretch the range for good, and that key would never trigger again.
          </p>
        </section>

        <section className="space-y-4">
          <Heading size="h2">The Knob Does Too Much</Heading>
          <p>
            Click the encoder to change modes and turn it to change the value. While you turn it, the key LEDs light up in that mode&apos;s color with a little level meter. Right now it has:
          </p>
          <ul className="list-disc list-inside space-y-2">
            <li>Mod wheel (MIDI CC 1)</li>
            <li>Velocity curve</li>
            <li>Chords, where every key plays an octave, power chord, major, minor, sus4, maj7 or min7</li>
            <li>Arpeggiator</li>
            <li>Pitch bend that springs back to center</li>
            <li>LED brightness</li>
            <li>Looper layers</li>
            <li>Ghost</li>
          </ul>
          <p>
            In looper mode the two transpose buttons turn into record and play/stop. You record a loop, stack up to 8 overdub layers on it, and turn the knob to undo or redo layers. The looper always keeps room for the note-off of every note that&apos;s still on, so even a full buffer can&apos;t leave a note stuck.
          </p>

          <div className="my-4">
            <img
              src="/Plink/plink-rainbow-leds.jpg"
              alt="Plink keyboard plugged in over USB with its column of LEDs lit in a rainbow"
              className="w-full rounded"
            />
            <p className="text-sm text-gray-600 mt-2">The startup rainbow. It plays a short jingle over MIDI at the same time.</p>
          </div>
        </section>

        <section className="space-y-4">
          <Heading size="h2">Ghost</Heading>
          <p>
            This one is experimental and definitely the weirdest thing on here. It&apos;s a call and response thing. You play a phrase and then rest for two beats. Plink figures out your tempo from the gaps between your notes, waits for the next bar line, and plays back an answer that&apos;s as many bars long as your phrase was.
          </p>
          <p>
            The notes come from a Markov chain built out of the last 128 notes you played, so it stays in whatever key you&apos;re in. It ends on your &quot;home&quot; note, which is just the note you&apos;ve been leaning on the most, and it lands on a beat. On low settings it reuses your rhythm. Turn it up and it starts varying the rhythm and jumping around more. Press any key and it stops so you can take over.
          </p>
          <p>
            Its notes go through the looper too, so you can overdub one of its answers into a loop.
          </p>
        </section>

        <section className="space-y-4">
          <Heading size="h2">The Board and the Case</Heading>
          <p>
            The PCB is done in KiCad. I ended up making my own footprints and 3D models for the Hall sensor, the switch and sensor combo, and the NeoPixels (both the 5050 SMD ones and the 8mm through hole ones). The case is modeled in FreeCAD. I rendered it before building it, so here&apos;s the plan next to how it came out.
          </p>

          <div className="my-4">
            <img
              src="/Plink/plink-render.jpg"
              alt="3D render of the Plink keyboard with lit LEDs"
              className="w-full rounded"
            />
            <p className="text-sm text-gray-600 mt-2">The render</p>
          </div>

          <div className="my-4">
            <img
              src="/Plink/plink-blue-leds.jpg"
              alt="Assembled Plink keyboard with its LEDs lit blue"
              className="w-full rounded"
            />
            <p className="text-sm text-gray-600 mt-2">The real one</p>
          </div>

          <div className="my-4">
            <img
              src="/Plink/plink-case-bottom.jpg"
              alt="Bottom of the black Plink case with the name PLINK cut through it"
              className="w-full rounded"
            />
            <p className="text-sm text-gray-600 mt-2">Bottom of the case, with the name cut all the way through</p>
          </div>
        </section>

        <section className="space-y-4">
          <Heading size="h2">Unit Tests for a Keyboard</Heading>
          <p>
            Partway through I split the code that touches the Pico away from the actual logic so I could test it. Anything hardware goes through a small abstraction layer. The pure parts (mux reading, the key state machine, encoder decoding, button debouncing, the looper and the ghost) take readings and timestamps as plain arguments. That means they build and run on my desktop against fake hardware, using Unity for the tests.
          </p>
          <p>
            CI checks formatting, runs the tests, builds the firmware and runs clang-tidy on every push. If I tag a version it publishes a release with the .uf2 attached.
          </p>
          <p>
            After the first flash you also never need the BOOTSEL button again. Hold the knob and press both transpose buttons, or open the serial port at 1200 baud, and it reboots into the bootloader on its own.
          </p>
        </section>

        <section className="space-y-4">
          <Heading size="h2">What&apos;s Left</Heading>
          <p>
            Incoming MIDI gets read and thrown away right now, so handling that is on the list. So are more knobs and pots for sending CC. The Pico&apos;s second core gets started at boot and then just sits there, and the plan is to use it for generative note patterns.
          </p>
          <p>
            All the firmware, KiCad and FreeCAD files are on{" "}
            <a href="https://github.com/Logan-Fouts/Plink" className="text-green-700 underline">GitHub</a>.
          </p>
        </section>
      </div>
    ),
  },
  {
    slug: "yamaha-digital-piano-repair",
    title: "Gutting a Yamaha Digital Piano to Fix One Tiny Board",
    date: "November 3, 2026",
    tagLine: "No service manual, stripped screws, a rotted volume pot, and two jumper wires",
    imgSrc: "/PianoRepair/Piano ripped apart.jpg",
    imgDescription: "Yamaha digital piano with the cabinet opened up and the keybed exposed",
    summary: "Tore down a $1000+ Yamaha digital piano to reach the volume/power board, replaced a corroded volume pot, and ran jumper wires around two sketchy traces that were acting up during testing.",
    content: (
      <div className="space-y-6 mb-10">
        <Heading size="h1">
          Gutting a Yamaha Digital Piano to Fix One Tiny Board
        </Heading>

        <p className="italic text-gray-600">
          The board I actually needed to work on is about the size of a stick of gum. Getting to it meant taking apart basically the entire piano.
        </p>

        <section className="space-y-4">
          <Heading size="h2">No Docs, No Problem (Kind Of)</Heading>
          <p>
            This is a Yamaha digital piano that goes for well over a thousand dollars, so it was worth saving. The first thing I did was look for a service manual or a teardown guide. There isn&apos;t really one. You can find a few forum posts and some parts listings, but nothing that tells you what order things come apart in or where the hidden screws are. So I just started taking screws out and taking pictures of everything so I&apos;d have a shot at getting it back together.
          </p>
        </section>

        <section className="space-y-4">
          <Heading size="h2">Someone Else Was Here First</Heading>
          <p>
            The volume and power switch live on a small board (Yamaha YE108) tucked up in the front of the cabinet. Normally you&apos;d expect to pull a panel and get at it from the top. Except somebody had already tried to fix this piano before me and stripped the screws I needed. They weren&apos;t coming out without making things worse.
          </p>
          <p>
            So I went in from the bottom instead, which meant ripping out pretty much everything between me and that board.
          </p>

          <div className="my-4">
            <img
              src="/PianoRepair/Small volume pcb i needed to get to but had to go in through bottom and rip everything apart due to stripped skrews from somewhere elses pervious attempt at fixing.jpg"
              alt="Inside of the piano cabinet viewed from below, showing the small volume board"
              className="w-full rounded"
            />
            <p className="text-sm text-gray-600 mt-2">Coming in from underneath. The little green board in the middle is what all this was for.</p>
          </div>

          <p>
            On the way I got a good look at the rest of the electronics. The main board (YD988) and the power supply board sit on the back side along with the speakers. They all looked fine, which was a relief, since there&apos;s no way I&apos;m finding a schematic for that main board.
          </p>

          <div className="my-4">
            <img
              src="/PianoRepair/Main pcb and daughter boards including speakers.jpg"
              alt="Yamaha main PCB and power supply board mounted inside the piano"
              className="w-full rounded"
            />
            <p className="text-sm text-gray-600 mt-2">Main board, power supply, and the speaker wiring</p>
          </div>
        </section>

        <section className="space-y-4">
          <Heading size="h2">The Volume Pot Was Gross</Heading>
          <p>
            Once I finally had the board out it was pretty obvious what was going on. The volume pot was covered in what I&apos;m about 99% sure is cat piss. It had eaten through the metal housing, there was crusty brown residue all over the legs and the board around it, and the whole thing was basically falling apart in my hand.
          </p>

          <div className="my-4">
            <img
              src="/PianoRepair/Old volume pot covered in cat piss desintegrating.jpg"
              alt="Corroded volume potentiometer on the Yamaha YE108 board"
              className="w-full rounded"
            />
            <p className="text-sm text-gray-600 mt-2">The old pot. Yeah.</p>
          </div>

          <p>
            I desoldered it, cleaned up the board as best I could, and put a new pot in.
          </p>
        </section>

        <section className="space-y-4">
          <Heading size="h2">Bypassing the Sketchy Traces</Heading>
          <p>
            Here&apos;s the annoying part. With the new pot in, I was testing it while it was still half apart, and it was still acting flaky. Wiggle the board a little and things would cut out. Whatever got spilled on it had also been sitting on the traces, and I&apos;m pretty sure a couple of them were corroded enough to be intermittent even though they looked okay-ish.
          </p>
          <p>
            Rather than chase it, I ran two jumper wires to replace the traces I didn&apos;t trust. One of them is the green wire below, going from the pot&apos;s pad straight down to the connector pin. After that, the cutting out stopped.
          </p>

          <div className="my-4">
            <img
              src="/PianoRepair/Volume and power pcb with jumper wire replacing sketchy trace.jpg"
              alt="Back of the volume board with a green jumper wire soldered across a trace"
              className="w-full rounded"
            />
            <p className="text-sm text-gray-600 mt-2">Back of the board with one of the jumpers in place</p>
          </div>

          <p>
            It&apos;s not the prettiest fix, but a piece of wire doesn&apos;t care how corroded the board under it is.
          </p>
        </section>

        <section className="space-y-4">
          <Heading size="h2">Putting It Back Together</Heading>
          <p>
            This is where all those pictures paid off. Reassembly was mostly just going through my camera roll backwards. Since I couldn&apos;t reuse the stripped screws the way they were, I had to work around those too.
          </p>
          <p>
            It works now. Volume is smooth, power switch is fine, and it doesn&apos;t cut out when you bump it.
          </p>
        </section>

        <section className="space-y-4">
          <Heading size="h2">If You&apos;re Trying This</Heading>
          <ul className="list-disc list-inside space-y-2">
            <li>Take a picture before every step. There&apos;s no manual to fall back on.</li>
            <li>If a screw starts to strip, stop. Finding another way in is way more work than doing it right the first time.</li>
            <li>If something got spilled on a board, don&apos;t trust the traces just because they look fine. Test with the board flexed a little.</li>
            <li>Jumper wires are a totally fine fix for a bad trace on a low current board like this.</li>
          </ul>
          <p>
            Probably the most work I&apos;ve ever put in to replace a single potentiometer, but it beats paying for a new piano.
          </p>
        </section>
      </div>
    ),
  },
  {
    slug: "meshtastic-mesh-tower",
    title: "DIY Solar-Powered Meshtastic Mesh Tower",
    date: "May 25, 2026",
    tagLine: "Building a rainproof, solar-powered mesh tower with Heltec V3 and salvaged solar panels",
    imgSrc: "/mesh tower.jpg",
    imgDescription: "Completed rainproof mesh tower with solar panels and antenna",
    summary: "Designed and 3D printed a rainproof case for a Heltec V3 mesh radio powered by salvaged solar panels. The device generates ~4W of power and includes a dedicated charge controller board for stable operation with a 1-foot 5.8 dBi fiberglass antenna.",
    content: (
      <div className="space-y-6 mb-10">
        <Heading size="h1">
          DIY Solar Meshtastic Tower: Scrapping Together an Outdoor Node
        </Heading>

        <p className="italic text-gray-600">
          What started as curiosity about old crappy solar panels ended as a mesh tower capable of extending LoRa coverage across my rural area, and deep into neighboring regions. Here&apos;s how I designed and built it.
        </p>

        <section className="space-y-4">
          <Heading size="h2">
            <Zap className="inline-block mr-2" /> The Concept: Always-On Mesh Coverage
          </Heading>
          <p>
            Meshtastic devices are great for off-grid communication, but they typically require manual recharging or a constant power source. I wanted to create something that could run indefinitely. The goal: a ruggedized outdoor node that acts as a permanent mesh relay point.
          </p>
        </section>

        <section className="space-y-4">
          <Heading size="h2">
            <Tv className="inline-block mr-2" /> The Design
          </Heading>
          <p>
            After I had finally decided I wanted to make this a permanent solution I knew I needed to work on the case. This would be my first weatherproof (hopefully) design. So I took some ideas into FreeCAD and came up with a simple case and sled idea to minimize the number of seals needed. Everything slots in from the bottom and makes it so water would have to travel upwards to get into anything. This is the first time I can honestly say I was happy to have a resin printer as opposed to a fdm printer since it needed to be water tight. Other then that honestly I hate working with resin!
          </p>
        </section>

        <section className="space-y-4">
          <Heading size="h2">
            <Hammer className="inline-block mr-2" /> Whats Inside
          </Heading>
          
          <Heading size="h3">Core Computing & Radio</Heading>
          <ul className="list-disc list-inside space-y-2">
            <li><strong>Heltec V3:</strong> This is the heart of the operation. Its a LoRa module with built-in display and processing power</li>
            <li><strong>Salvaged Solar Panels:</strong> Pulled from an old portable battery charger</li>
            <li><strong>Battery:</strong> 7000 mAh </li>
            <li><strong>Separate Charge Controller Board:</strong> Manages charging independently from the main circuit for stability</li>
          </ul>

          <Heading size="h3">Antenna & Connectivity</Heading>
          <ul className="list-disc list-inside space-y-2">
            <li><strong>1-foot 5.8 dBi Fiberglass Antenna:</strong> Provides excellent gain without needing a massive tower</li>
            <li><strong>O-ring seal:</strong> Creates a weatherproof connection at the antenna pass-through</li>
          </ul>

          <div className="my-4">
            <img 
              src="/mesh node.jpg" 
              alt="Close-up view of the mesh node internals"
              className="w-full rounded"
            />
            <p className="text-sm text-gray-600 mt-2">A closer look at the case: <i>ignore some of the printing scars</i></p>
          </div>
        </section>

        <section className="space-y-4">
          <Heading size="h2">
            <Zap className="inline-block mr-2" /> The Power System
          </Heading>

          <Heading size="h3">Salvaged Solar Panels</Heading>
          <p>
            I didn&apos;t want to spend $100+ on new solar panels, so I pulled these from an old portable battery charger sitting in a drawer. They are not premium by any means, but they work surprisingly well:
          </p>
          <ul className="list-disc list-inside space-y-2">
            <li>Estimated output: ~4 watts under ideal conditions</li>
            <li>Enough to keep the Heltec running and charge the battery during the day</li>
            <li>More than adequate for a relay node that doesn&apos;t need to transmit constantly</li>
          </ul>

          <Heading size="h3">Dedicated Charge Controller</Heading>
          <p>
            Rather than connecting solar directly to the heltec, I added a separate charge management board. This provides several benefits:
          </p>
          <ul className="list-disc list-inside space-y-2">
            <li>Stabilizes power delivery to the Heltec</li>
            <li>Handles voltage regulation from the solar panels</li>
            <li>Allows the main circuit to focus on processing and radio</li>
          </ul>

          <p>
            The result is a suprisingly solid power system that can run nearly 24/7 with no manual intervention. Even on cloudy days, the Heltec keeps running and pulls some power to slow discharge.
          </p>
        </section>

        <section className="space-y-4">
          <Heading size="h2">
            <BarChart className="inline-block mr-2" /> Performance & Results
          </Heading>
          <p>
            After some rainy day testing:
          </p>
          <ul className="list-disc list-inside space-y-2">
            <li>Zero water intrusion even during heavy rain</li>
            <li>Consistent 4-watt power generation during sunny days</li>
            <li>Battery holds charge through multi-day cloudy periods</li>
            <li>Heltec operating normally with solid mesh connectivity</li>
            <li>Antenna providing excellent coverage for its size</li>
          </ul>
        </section>

        <p>
          It has been pretty neat. Ive managed to get pure rf connections around 250 kms away. It took 5 hops and two high placed nodes but it worked. Shout out to the KeyStone Amateur Radio Society and their KARS Summit Node in PA!
        </p>
      </div>
    ),
  },
  {
    slug: "speaker-repair",
    title: "Repairing $10 M-Audio Studio Monitors",
    date: "December 7, 2025",
    tagLine: "Fixing power supply and signal path issues in used studio monitors",
    imgSrc: "/speaker.jpg",
    imgDescription: "M-Audio AV 40",
    summary: "Diagnosed and repaired faulty capacitors in M-Audio AV-40 monitors, then created custom mounts for tripod installation.",
    content: (
      <div className="space-y-6 mb-10">
        <a href="#speaker-repair-details">
          <h1 className="text-3xl font-bold mb-4 text-blue-700">
            How I Fixed a $10 Pair of Dead Studio Monitors
          </h1>
        </a>

        <p className="italic text-gray-600">
          I found these M-Audio AV-40 monitors listed as, for parts/not working, on Marketplace. For $10, I figured even if I couldnt fix them, Id learn something trying.
        </p>

        <section className="space-y-4">
          <Heading size="h2">
            The First Problem: That Annoying Hum
          </Heading>
          
          <div className="my-4">
            <img 
              src="/speaker-pcb.jpg" 
              alt="M-Audio AV-40 monitors as purchased"
              className="w-full rounded"
            />
            <p className="text-sm text-gray-600 mt-2">The AV-40 monitors before repair</p>
          </div>

          <p>
            When I plugged them in, all I got was a loud 60Hz hum no music, just that persistent electrical buzz. Classic symptom: bad power supply capacitors. I opened them up (fighting through way more factory glue than seemed necessary) and sure enough, found several swollen capacitors right where the AC power comes in.
          </p>
          <p>
            I replaced all the power supply caps, and just like that the hum disappeared. Success! Well, partial success anyway.
          </p>
        </section>

        <section className="space-y-4">
          <Heading size="h2">
            The Second Surprise: Why So Quiet?
          </Heading>
          <p>
            Now the speakers worked, but they were whisper-quiet even at full volume. I was scratching my head until, while poking around with my multimeter, I accidentally shorted across a capacitor in the signal path.
          </p>
          
          <p>
            Suddenly volume! The sound jumped to normal levels. That aha moment told me this capacitor had failed open-circuit, blocking the audio signal while still passing DC voltage for the amplifier bias.
          </p>
          
          <div className="my-4">
            <img 
              src="/spaker-vol-cap.jpg" 
              alt="PCB showing replaced capacitors"
              className="w-full rounded"
            />
            <p className="text-sm text-gray-600 mt-2">Power supply capacitors (red) and that tricky signal path capacitor (blue) I replaced</p>
          </div>

          <p>
            One more capacitor replacement later, and finally crisp, full-volume sound. Total parts cost: under $5. Not bad.
          </p>
        </section>

        <section className="space-y-4">
          <Heading size="h2">
            While I Was in There...
          </Heading>
          <p>
            Since I already had everything apart, I took care of a few things that bothered me:
          </p>
          <ul className="list-disc list-inside space-y-2">
            <li>Extended some internal cables that were pulled too tight</li>
            <li>Resoldered a few joints that looked questionable</li>
            <li>Added hot glue for strain relief on the repaired spots</li>
            <li>Cleaned up the factory adhesive mess from my earlier struggles</li>
          </ul>
        </section>

        <section className="space-y-4">
          <Heading size="h2">
            Making Them Fit My Space
          </Heading>
          
          <div className="my-4">
            <img 
              src="/speaker-mount-design.jpg" 
              alt="3D model of speaker mount"
              className="w-full rounded"
            />
            <p className="text-sm text-gray-600 mt-2">The mount I designed and printed</p>
          </div>

          <p>
            I had a pair of green screen tripods sitting unused, so I designed custom brackets to mount the speakers on them. A quick 3D model, some resin printing, and suddenly I had a proper studio monitor setup.
          </p>
          
          <div className="my-4">
            <img 
              src="/mounted-speakers.jpg" 
              alt="Monitors mounted on tripods"
              className="w-full rounded"
            />
            <p className="text-sm text-gray-600 mt-2">The finished setup much better than having them on my desk</p>
          </div>

          <p>
            Now they sit at ear level on either side of my workspace, easily adjustable thanks to the tripods. No desk space taken up, perfect positioning for mixing.
          </p>
        </section>

        <section className="space-y-4">
          <Heading size="h2">
            What I Learned
          </Heading>
          <p>
            This whole project reminded me that a lot of dead electronics just have common, fixable problems. In this case, it was aging capacitors first in the power supply, then in the signal path.
          </p>
          <p>
            For about $15 total ($10 for the speakers, $5 for parts), I got a pair of solid studio monitors and a custom mounting solution. More importantly, I got that satisfaction of fixing something that someone else had written off as trash.
          </p>
          <p>
            Sometimes the best gear isnt the newest or most expensive its the stuff you bring back to life yourself.
          </p>
        </section>
      </div>
    ),
  },
  {
    slug: "meshtastic-safety-bot",
    title: "MeshBot: A Safety Assistant for Areas Without Cell Service",
    date: "December 3, 2025",
    tagLine: "A solar-powered communications device that provides wilderness safety info where phones dont work",
    imgSrc: "/meshtastic.jpg",
    imgDescription: "Simple electronics setup with antenna, ready for outdoor use",
    summary: "Built a low-cost device that lets people ask safety questions and get answers in remote areas no internet or cell service needed.",
    content: (
      <div className="space-y-6 mb-10">
        <a href="https://github.com/Logan-Fouts/MeshBot">
          <h1 className="text-3xl font-bold mb-4 text-green-700 underline">
            MeshBot: Keeping People Safe When Theyre Off the Grid
          </h1>
        </a>

        <p className="italic text-gray-600">
          For rangers, hikers, or anyone working in remote areas: what happens when someone gets hurt or lost and theres no cell signal? MeshBot provides basic safety information right where its needed most.
        </p>

        <section className="space-y-4">
          <Heading size="h2">
            The Problem Were Solving
          </Heading>
          <p>
            Forestry areas often have spotty or no cell service. When visitors or staff need quick information about first aid, wildlife, or local hazards theyre completely cut off. Traditional solutions like satellite phones are expensive, and radio requires someone on the other end.
          </p>
          <p>
            MeshBot sits somewhere in between: its like having a basic safety guidebook that anyone with a simple radio app can access.
          </p>
        </section>

        <section className="space-y-4">
          <Heading size="h2">
            How It Works (Simply)
          </Heading>
          
          <Heading size="h3">1. The Hardware</Heading>
          <ul className="list-disc list-inside space-y-2">
            <li>A Raspberry Pi (small computer) with a LoRa radio</li>
            <li>Powered by solar panel and battery</li>
            <li>In a weatherproof box in a location with great line of sight</li>
          </ul>

          <Heading size="h3">2. How People Use It</Heading>
          <p>
            Someone with the free Meshtastic app on their phone can:
          </p>
          <ul className="list-disc list-inside space-y-2">
            <li>Scan a QR code at the station</li>
            <li>Send a text question</li>
            <li>Get a text answer within seconds</li>
          </ul>

          <CodeBlock
            code={`Example conversation:

User: "Someone got a deep cut on their leg"
Bot: "Apply pressure with clean cloth. 
     Elevate the leg. Dont remove anything stuck in wound.
     Get professional help as soon as possible."`}
            language="text"
          />
        </section>

        <section className="space-y-4">
          <Heading size="h2">
            What It Can Help With
          </Heading>
          <ul className="list-disc list-inside space-y-2">
            <li><strong>Basic First Aid:</strong> Cuts, burns, sprains, bites</li>
            <li><strong>Wildlife Safety:</strong> What to do around bears, snakes, etc.</li>
            <li><strong>Plant Identification:</strong> Common plants, whats poisonous</li>
            <li><strong>Weather Safety:</strong> Recognizing dangerous conditions</li>
            <li><strong>Emergency Procedures:</strong> How to signal for help</li>
          </ul>
        </section>

        <section className="space-y-4">
          <Heading size="h2">
            Why It Makes Sense for Forestry
          </Heading>
          
          <Heading size="h3">Low Cost & Simple</Heading>
          <ul className="list-disc list-inside space-y-2">
            <li>Total hardware cost: under $150</li>
            <li>No monthly fees or subscriptions</li>
            <li>Sets up in under an hour</li>
            <li>Runs for months on solar power</li>
          </ul>

          <Heading size="h3">No Special Training Needed</Heading>
          <ul className="list-disc list-inside space-y-2">
            <li>Visitors use their own phones with a meshtastic device</li>
            <li>Works like texting</li>
          </ul>
        </section>

        <section className="space-y-4">
          <Heading size="h2">
            Safety First Approach
          </Heading>
          <ul className="list-disc list-inside space-y-2">
            <li>Always reminds users: This is general info, get professional help</li>
            <li>Knows its limits and says when something needs a real expert</li>
            <li>Can include local emergency contact numbers</li>
          </ul>
        </section>

        <section className="space-y-4">
          <Heading size="h2">
            Good Places to Try It
          </Heading>
          <ul className="list-disc list-inside space-y-2">
            <li><strong>Remote trailheads:</strong> Where cell service ends</li>
            <li><strong>Visitor centers:</strong> As an added safety resource</li>
            <li><strong>Campgrounds:</strong> For after hours questions</li>
            <li><strong>Research stations:</strong> Quick reference for field workers</li>
          </ul>
        </section>

        <section className="space-y-4">
          <Heading size="h2">
            Its Just a Tool, Not a Replacement
          </Heading>
          <p>
            MeshBot doesnt replace rangers, trail signs, or emergency services. Its an extra layer of safety like having a basic wilderness guidebook that can answer questions 24/7, even when the visitor center is closed.
          </p>
        </section>

        <div className="rounded-lg border-l-4 border-green-500 pl-4">
          <Heading size="h3" className="text-green-800">
            Looking for Pilot Sites
          </Heading>
          <p>
            Im looking to work with forestry offices to test this in real settings. Wed customize it for your specific area local plants, animals, protocols and see how visitors use it. The goal is to make it genuinely helpful without being complicated.
          </p>
          <p className="mt-2">
            Interested in trying one at a trailhead or visitor center? I can help set it up and gather feedback from your team and visitors.
          </p>
        </div>

        <p>
          At its heart, MeshBot is about using simple, affordable technology to make wilderness areas a bit safer. It wont solve every problem, but it might help someone make better decisions when theyre miles from help.
        </p>
      </div>
    ),
  },
  {
    slug: "nuphy-linux-keyboard-control",
    title: "NuPhy Linux: USB HID Communication for Keyboard Control",
    date: "September 28, 2025",
    tagLine: "Building a command-line utility for hardware control using low-level USB communication",
    imgSrc: "/nuphy.png",
    imgDescription: "NuPhy 75 keyboard with RGB lighting controlled via Linux command-line utility",
    summary: "Developed a C-based command-line utility enabling full control of NuPhy 75 keyboard lighting and key mappings on Linux through direct USB HID communication.",
    content: (
      <div className="space-y-6 mb-10">
        <a href="https://github.com/Logan-Fouts/NuphyOnLinux">
          <h1 className="text-3xl font-bold mb-4 text-blue-600 underline">
            NuPhy Linux: Bridging Hardware Gaps Through Systems Programming
          </h1>
        </a>

        <p className="italic text-gray-600">
          When proprietary hardware lacks Linux support, sometimes you need to roll up your sleeves and speak directly to the hardware. This project demonstrates low-level USB communication and reverse engineering skills applied to real-world hardware compatibility challenges.
        </p>

        <section className="space-y-4">
          <Heading size="h2">
            <Terminal className="inline-block mr-2" /> The Challenge: Hardware Without Software
          </Heading>
          <p>
            The NuPhy 75 keyboard offers impressive RGB lighting capabilities and customizable key mappings, but like many hardware manufacturers, official Linux support was an afterthought. Rather than accept limited functionality, I developed a comprehensive solution that provides full hardware control through direct USB HID communication.
          </p>
          <ul className="list-disc list-inside space-y-2">
            <li><strong>Problem:</strong> No official Linux driver or control software</li>
            <li><strong>Solution:</strong> Reverse-engineered USB HID protocol for complete hardware access</li>
            <li><strong>Result:</strong> Full lighting and mapping control via command-line interface</li>
          </ul>
        </section>

        <section className="space-y-4">
          <Heading size="h2">
            <Layers className="inline-block mr-2" /> Technical Implementation
          </Heading>
          <p>
            This project showcases several key technical competencies valuable in systems programming and embedded development:
          </p>
          
          <Heading size="h3">Low-Level USB Communication</Heading>
          <ul className="list-disc list-inside space-y-2">
            <li><strong>libusb-1.0 Integration:</strong> Direct USB HID device communication</li>
            <li><strong>Protocol Analysis:</strong> Reverse-engineered proprietary communication protocols</li>
            <li><strong>Hardware Abstraction:</strong> Clean API layer over raw USB operations</li>
          </ul>

          <Heading size="h3">Systems Programming in C</Heading>
          <CodeBlock
            code={`// Example usage demonstrating the clean API design
nuphy_linux --set-mode 3 2 4      // Rainbow mode, medium brightness, fast speed
nuphy_linux --set-key F1 ESC      // Remap F1 to Escape`}
            language="bash"
          />
          <ul className="list-disc list-inside space-y-2">
            <li><strong>Memory Management:</strong> Efficient resource handling for USB operations</li>
            <li><strong>Error Handling:</strong> Robust failure detection and recovery</li>
            <li><strong>Cross-Platform Compatibility:</strong> Linux-focused with portable design patterns</li>
          </ul>
        </section>

        <section className="space-y-4">
          <Heading size="h2">
            <Keyboard className="inline-block mr-2" /> Feature Set & Capabilities
          </Heading>
          <p>
            The utility provides comprehensive control over all keyboard lighting and functionality:
          </p>
          <ul className="list-disc list-inside space-y-2">
            <li><strong>22 Animation Modes:</strong> From static lighting to complex patterns like &ldquo;rotating_windmill&rdquo; and &ldquo;colorful_waterfall&rdquo;</li>
            <li><strong>Granular Control:</strong> Independent brightness (0-4) and speed (0-4) settings</li>
            <li><strong>Key Remapping:</strong> Individual key value assignment for custom layouts</li>
          </ul>
        </section>

        <section className="space-y-4">
          <Heading size="h2">
            <Hammer className="inline-block mr-2" /> Engineering Approach
          </Heading>
          <p>
            This project demonstrates several important engineering principles:
          </p>
          
          <Heading size="h3">Reverse Engineering Methodology</Heading>
          <ul className="list-disc list-inside space-y-2">
            <li>USB traffic analysis to understand proprietary protocols</li>
            <li>Systematic testing of command structures and parameters</li>
            <li>Documentation of findings for reproducible results</li>
          </ul>

          <Heading size="h3">Software Architecture</Heading>
          <ul className="list-disc list-inside space-y-2">
            <li><strong>Modular Design:</strong> Separate concerns for USB communication, command parsing, and hardware abstraction</li>
            <li><strong>Clean CLI Interface:</strong> Intuitive command structure following Unix conventions</li>
            <li><strong>Maintainable Codebase:</strong> Well-structured C code with clear separation of responsibilities</li>
          </ul>
        </section>

        <section className="space-y-4">
          <Heading size="h2">
            <Zap className="inline-block mr-2" /> Professional Value & Skills Demonstrated
          </Heading>
          <p>
            This project showcases several competencies highly valued in systems and embedded development roles:
          </p>
          <ul className="list-disc list-inside space-y-2">
            <li><strong>Hardware Communication:</strong> Direct USB/HID protocol implementation</li>
            <li><strong>Reverse Engineering:</strong> Analyzing and documenting proprietary protocols</li>
            <li><strong>C Programming:</strong> Low-level systems programming with proper resource management</li>
            <li><strong>Linux Development:</strong> Native Linux application development and deployment</li>
            <li><strong>Problem Solving:</strong> Creating solutions where none existed commercially</li>
            <li><strong>Documentation:</strong> Comprehensive user documentation and technical specifications</li>
          </ul>
        </section>

        <section className="space-y-4">
          <Heading size="h2">
            <Computer className="inline-block mr-2" /> Impact & Open Source Contribution
          </Heading>
          <p>
            Beyond solving a personal hardware compatibility issue, this project contributes to the broader Linux ecosystem:
          </p>
          <ul className="list-disc list-inside space-y-2">
            <li><strong>Community Benefit:</strong> Enables Linux users to fully utilize their hardware investment</li>
            <li><strong>Open Source Contribution:</strong> MIT licensed for community adoption and improvement</li>
            <li><strong>Technical Documentation:</strong> Serves as reference for similar hardware integration projects</li>
          </ul>
        </section>

        <p>
          The NuPhy Linux project exemplifies the kind of technical problem-solving and systems-level programming that drives innovation in hardware compatibility and embedded systems. It demonstrates the ability to work at the intersection of hardware and software, creating robust solutions that bridge proprietary hardware with open-source ecosystems. For organizations working with custom hardware, IoT devices, or embedded systems, these skills translate directly to solving real-world integration challenges.
        </p>
      </div>
    ),
  },
  {
    slug: "contrib-cal-v2-commercial-partnership",
    title: "Contrib Cal V2: From Open Source Project to Commercial Partnership",
    date: "September 28, 2025",
    tagLine: "How a weekend project became a commercial product through strategic partnership with Elecrow",
    imgSrc: "/contrib-cal.png",
    imgDescription: "Contrib Cal V2 showing GitHub contribution LED matrix with commercial-grade PCB and 3D printed enclosure",
    summary: "Transformed the Contrib Cal project into a commercial product through partnership with Elecrow, complete with professional manufacturing, TDD-rewritten codebase, and streamlined installation process.",
    content: (
      <div className="space-y-6 mb-10">
        <a href="https://github.com/Logan-Fouts/CCal_V2">
        <h1 className="text-3xl font-bold mb-4 text-blue-600 underline">
          Contrib Cal V2: From Prototype to Product - A Commercial Partnership
        </h1>
        </a>

        <p className="italic text-gray-600">
          What started as a weekend hardware hack has evolved into a commercial product partnership with Elecrow. This journey showcases the path from open-source prototype to market-ready hardware product, demonstrating both technical excellence and business acumen.
        </p>

        <section className="space-y-4">
          <Heading size="h2">
            <Lightbulb className="inline-block mr-2" /> From Hobby to Partnership
          </Heading>
          <p>
            The original Contrib Cal caught the attention of Elecrow, a leading electronics manufacturer, who reached out to establish a partnership for commercial production. This transition from personal project to commercial product required significant technical and business planning:
          </p>
          <ul className="list-disc list-inside space-y-2">
            <li><strong>Partnership Role:</strong> Partner seller with Elecrow for manufacturing and distribution</li>
            <li><strong>Technical Deliverables:</strong> Complete BOM, assembly instructions, and manufacturing files</li>
            <li><strong>Market Positioning:</strong> DIY kit (~$70) and fully assembled version (~$100)</li>
            <li><strong>Production Planning:</strong> Waitlist-driven demand validation before manufacturing commitment</li>
          </ul>
        </section>

        <section className="space-y-4">
          <Heading size="h2">
            <Terminal className="inline-block mr-2" /> Technical Evolution: V2 Improvements
          </Heading>
          <p>
            Preparing for commercial production required a complete technical overhaul to ensure reliability and ease of use:
          </p>
          
          <Heading size="h3">Test-Driven Development Rewrite</Heading>
          <CodeBlock
            code={`# Professional setup process with automated installation
curl -sSL https://contrib-cal.com/setup.sh | bash

# TDD-based codebase ensures reliability
pytest tests/ --coverage
# All critical functions now have comprehensive test coverage`}
            language="bash"
          />
          <ul className="list-disc list-inside space-y-2">
            <li><strong>Codebase Rewrite:</strong> Complete reconstruction using Test-Driven Development methodology</li>
            <li><strong>Automated Setup:</strong> One-line installation script for seamless deployment</li>
            <li><strong>Enhanced Reliability:</strong> Comprehensive test coverage for production-grade stability</li>
            <li><strong>Professional Documentation:</strong> Complete assembly guides and technical specifications</li>
          </ul>

          <Heading size="h3">Manufacturing-Ready Design</Heading>
          <ul className="list-disc list-inside space-y-2">
            <li><strong>Custom PCB Design:</strong> Professional PCB layout optimized for automated assembly</li>
            <li><strong>3D Printing Files:</strong> Production-ready STL files with tolerance specifications</li>
            <li><strong>Component Sourcing:</strong> Complete BOM with supplier information and alternatives</li>
            <li><strong>Quality Control:</strong> Assembly and testing procedures for consistent product quality</li>
          </ul>
        </section>

        <section className="space-y-4">
          <Heading size="h2">
            <Computer className="inline-block mr-2" /> Enhanced Feature Set
          </Heading>
          <p>
            Version 2 expanded far beyond the original GitHub visualization concept:
          </p>
          <ul className="list-disc list-inside space-y-2">
            <li><strong>Multi-Service Integration:</strong> Pi-hole, Tailscale, and Syncthing for comprehensive utility</li>
            <li><strong>Weather Display:</strong> Real-time weather animations and temperature display</li>
            <li><strong>Web Interface:</strong> Browser-based configuration and control panel</li>
            <li><strong>Modular Architecture:</strong> Easy addon system for extensibility</li>
            <li><strong>Professional Packaging:</strong> Ready for retail distribution with comprehensive documentation</li>
          </ul>
        </section>

        <section className="space-y-4">
          <Heading size="h2">
            <BarChart className="inline-block mr-2" /> Business & Technical Strategy
          </Heading>
          <p>
            The commercial transition required balancing technical excellence with market viability:
          </p>
          
          <Heading size="h3">Market Validation Approach</Heading>
          <ul className="list-disc list-inside space-y-2">
            <li><strong>Waitlist Strategy:</strong> Pre-launch interest gauging with 50+ signup threshold for production</li>
            <li><strong>Dual Product Tiers:</strong> DIY kit for makers, assembled version for convenience buyers</li>
            <li><strong>Open Source Commitment:</strong> All designs remain open-source regardless of commercial success</li>
          </ul>

          <Heading size="h3">Professional Product Website</Heading>
          <p>
            Developed a comprehensive product website at{" "}
            <a href="https://contrib-cal.com" className="text-blue-600 underline">
              contrib-cal.com
            </a>{" "}
            featuring:
          </p>
          <ul className="list-disc list-inside space-y-2">
            <li>Professional product photography and animations</li>
            <li>Technical specifications and feature demonstrations</li>
            <li>Waitlist management and market research integration</li>
            <li>Comprehensive documentation and support resources</li>
          </ul>
        </section>

        <section className="space-y-4">
          <Heading size="h2">
            <Hammer className="inline-block mr-2" /> Professional Skills Demonstrated
          </Heading>
          <p>
            This project evolution showcases competencies valuable across technical and business roles:
          </p>
          <ul className="list-disc list-inside space-y-2">
            <li><strong>Product Management:</strong> Feature planning, market research, and roadmap execution</li>
            <li><strong>Manufacturing Partnership:</strong> Technical liaison with commercial manufacturers</li>
            <li><strong>Quality Assurance:</strong> TDD implementation and comprehensive testing strategies</li>
            <li><strong>Technical Documentation:</strong> Production-ready assembly guides and specifications</li>
            <li><strong>Market Strategy:</strong> Pricing analysis, demand validation, and go-to-market planning</li>
            <li><strong>Full-Stack Development:</strong> Hardware design, firmware development, and web interface creation</li>
          </ul>
        </section>

        <section className="space-y-4">
          <Heading size="h2">
            <Zap className="inline-block mr-2" /> Impact & Future Vision
          </Heading>
          <p>
            The Contrib Cal partnership demonstrates the potential for open-source hardware projects to achieve commercial success while maintaining community values:
          </p>
          <ul className="list-disc list-inside space-y-2">
            <li><strong>Commercial Viability:</strong> Proven market demand for developer-focused hardware</li>
            <li><strong>Open Source Commitment:</strong> All designs remain freely available</li>
            <li><strong>Community Building:</strong> Creating a platform for maker education and engagement</li>
            <li><strong>Scalable Model:</strong> Framework for future hardware entrepreneurship ventures</li>
          </ul>
        </section>

        <p>
          The evolution of Contrib Cal from weekend project to commercial partnership exemplifies the intersection of technical excellence, market awareness, and strategic thinking. This project demonstrates not just the ability to build innovative hardware solutions, but also to recognize commercial opportunities, establish professional partnerships, and execute the complex transition from prototype to product. For organizations looking to bridge the gap between engineering innovation and market success, this project showcases the complete product development lifecycle in action.
        </p>
      </div>
    ),
  },
  {
    slug: "bonsai-for-kids-app",
    title: "Bonsai for Kids Made Easy - Book Reading App",
    date: "June 15, 2025",
    tagLine: "Private educational app combining EPUB reading with gamification for young bonsai enthusiasts",
    imgSrc: "/bonsai-app.png",
    imgDescription: "Bonsai for Kids app showing book reading interface and virtual bonsai collection",
    summary: "Developed a private educational app featuring EPUB reading, virtual bonsai collection, daily wisdom, and bookmark functionality using React Native and Expo.",
    content: (
      <div className="space-y-6 mb-10">
        <Heading size="h1">
          Bonsai for Kids: Blending Education with Gamification
        </Heading>

        <p className="italic text-gray-600">
          A private client project that transformed a bonsai book into an interactive learning experience for children through creative app development.
        </p>

        <section className="space-y-4">
          <Heading size="h2">
            <Book className="inline-block mr-2" /> Project Overview
          </Heading>
          <p>
            This closed-source application was developed exclusively for a client in the bonsai space. The app combines:
          </p>
          <ul className="list-disc list-inside space-y-2">
            <li>
              <strong>EPUB reader:</strong> Full book reading experience using epubjs
            </li>
            <li>
              <strong>Virtual collection:</strong> Gamified bonsai collecting system
            </li>
            <li>
              <strong>Daily wisdom:</strong> Bite-sized educational content
            </li>
            <li>
              <strong>Bookmarking:</strong> Reference management for young learners
            </li>
          </ul>
        </section>

        <section className="space-y-4">
          <Heading size="h2">
            <Terminal className="inline-block mr-2" /> Technical Implementation
          </Heading>
          <p>
            Built with modern cross-platform technologies:
          </p>
          <ul className="list-disc list-inside space-y-2">
            <li>
              <strong>Frontend:</strong> React Native with Expo for cross-platform compatibility
            </li>
            <li>
              <strong>State Management:</strong> Context API for efficient data flow
            </li>
            <li>
              <strong>EPUB Reader:</strong> @epubjs-react-native/core implementation
            </li>
            <li>
              <strong>Data Persistence:</strong> AsyncStorage for offline functionality
            </li>
          </ul>
        </section>

        <section className="space-y-4">
          <Heading size="h2">
            <Lightbulb className="inline-block mr-2" /> Creative Solutions
          </Heading>
          <p>
            Innovative approaches that enhanced the learning experience:
          </p>
          <ul className="list-disc list-inside space-y-2">
            <li>
              <strong>Virtual Bonsai System:</strong> Designed a collection mechanic similar to trading cards
            </li>
            <li>
              <strong>Daily Wisdom:</strong> JSON-based content system with random selection
            </li>
            <li>
              <strong>Progress Tracking:</strong> Visual indicators tied to reading milestones
            </li>
          </ul>
        </section>

        <section className="space-y-4">
          <Heading size="h2">
            <Video className="inline-block mr-2" /> Video Learning System
          </Heading>
          <p>
            To enhance the educational experience, I implemented a video integration system allowing seamless viewing of the client&apos;s bonsai tutorial content:
          </p>
          <ul className="list-disc list-inside space-y-2">
            <li>
              <strong>Modular video player:</strong> React Native component supporting both embedded and full-screen playback
            </li>
            <li>
              <strong>Progress tracking:</strong> Watched videos are marked complete and contribute to the user&apos;s learning progress
            </li>
          </ul>
        </section>

        <section className="space-y-4">
          <Heading size="h2">
            <BarChart className="inline-block mr-2" /> Results
          </Heading>
          <p>
            The app successfully achieved client objectives:
          </p>
          <ul className="list-disc list-inside space-y-2">
            <li>Increase in engagement with educational content</li>
            <li>Positive feedback on intuitive interface</li>
            <li>Modern design tailored to work with both adults and children</li>
          </ul>
          <p className="text-sm text-gray-500">
            Note: Specific metrics shared with employer prospects under confidentiality.
          </p>
        </section>

        <p>
          This project delivered a polished, educational mobile experience with technical rigor and engaging design. While the codebase remains private, I can discuss architectural decisions and problem-solving approaches.
        </p>
      </div>
    ),
  },
  {
    slug: "contrib-cal-github-calendar",
    title: "Contrib Cal: Physical GitHub Contribution Tracker",
    date: "April 28, 2025",
    tagLine:
      "A 3D printed Raspberry Pi Pico project that visualizes GitHub activity with NeoPixel LEDs",
    imgSrc: "/contrib-cal.JPG",
    imgDescription: "Contrib Cal showing GitHub contribution LED matrix",
    summary:
      "Created a physical GitHub contribution calendar using a Raspberry Pi Pico 2W and NeoPixel LEDs, housed in a custom 3D printed opaque black enclosure with MicroPython firmware.",
    content: (
      <div className="space-y-6 mb-10">
        <Heading size="h1">
          Contrib Cal: Bringing GitHub&apos;s Activity Graph Into the Physical
          World
        </Heading>

        <p className="italic text-gray-600">
          What began as a weekend project became a tangible way to track coding
          habits - a 3D printed GitHub contribution calendar that lights up with
          your development activity.
        </p>

        <section className="space-y-4">
          <Heading size="h2">
            <Github className="inline-block mr-2" /> The Concept
          </Heading>
          <p>
            Inspired by GitHub&apos;s signature contribution graph, I designed
            Contrib Cal to display 28 days of activity through illuminated
            squares. Each of the 28 NeoPixel LEDs represents a day, glowing
            brighter green as contributions increase - just like the digital
            version.
          </p>
          <ul className="list-disc list-inside space-y-2">
            <li>
              <strong>Real-time visualization:</strong> Shows today plus the
              previous 27 days of activity
            </li>
            <li>
              <strong>Startup animations:</strong> Playful LED sequences on
              power-up
            </li>
            <li>
              <strong>Hackable:</strong> Simple MicroPython code makes every bit
              of it easy to change
            </li>
          </ul>
          <p>
            I created a{" "}
            <a
              href="https://contrib-cal.com"
              className="text-blue-600 underline"
            >
              product launch website
            </a>{" "}
            using React and deployed on Vercel to showcase the project and
            provide build instructions.
          </p>
        </section>

        <section className="space-y-4">
          <Heading size="h2">
            <Terminal className="inline-block mr-2" /> Technical Implementation
          </Heading>
          <p>
            The project combines several technologies into a compact desktop
            device:
          </p>
          <ul className="list-disc list-inside space-y-2">
            <li>
              <strong>Hardware:</strong> Raspberry Pi Pico 2W with NeoPixel LEDs
            </li>
            <li>
              <strong>Enclosure:</strong> Custom opaque black resin-printed case
              with precise light channels
            </li>
            <li>
              <strong>Software:</strong> MicroPython for easy customization
            </li>
            <li>
              <strong>Website:</strong> React-based product site deployed on
              Vercel
            </li>
          </ul>
          <p>
            The firmware fetches contribution data through GitHub&apos;s API and
            maps it to LED brightness values. I chose MicroPython specifically
            to make it accessible for others to modify - whether changing
            animation patterns, brightness curves, or data sources.
          </p>
        </section>

        <section className="space-y-4">
          <Heading size="h2">
            <Zap className="inline-block mr-2" /> Design Challenges
          </Heading>
          <p>
            Creating a polished physical product presented unique challenges:
          </p>
          <ul className="list-disc list-inside space-y-2">
            <li>
              <strong>Hackability/Usability:</strong> I wanted to make it as
              easy to hack as possible for users so I took extra steps to make
              the build process from soldering to changing to code simple.
            </li>
            <li>
              <strong>Light isolation:</strong> The opaque black case required
              precise channel design to prevent light bleed between squares
            </li>
            <li>
              <strong>Website integration:</strong> Ensuring the React site
              clearly communicated both the technical and creative aspects of
              the project
            </li>
          </ul>
          <p>
            The final design uses a three-part assembly - The case, LED grid,
            and top diffuser with an LED separator - all printed in black resin.
          </p>
        </section>

        <section className="space-y-4">
          <Heading size="h2">
            <Computer className="inline-block mr-2" /> Product Website
          </Heading>
          <p>
            The{" "}
            <a
              href="https://contrib-cal.com"
              className="text-blue-600 underline"
            >
              Contrib Cal website
            </a>{" "}
            serves as both a showcase and documentation hub:
          </p>
          <ul className="list-disc list-inside space-y-2">
            <li>Built with React for a modern, responsive experience</li>
            <li>Deployed on Vercel for optimal performance</li>
            <li>
              Includes detailed build guides and customization documentation
            </li>
            <li>Showcases the device with high-quality product photography</li>
          </ul>
        </section>

        <p>
          Contrib Cal bridges the digital and physical worlds, transforming
          abstract commit history into a tangible display. The opaque black
          enclosure gives it a professional look while the open-source firmware
          invites customization. Project files are available on{" "}
          <a
            href="https://github.com/Logan-Fouts/Contrib_Cal"
            className="text-blue-600 underline"
          >
            GitHub
          </a>{" "}
          for anyone interested in building their own version.
        </p>
      </div>
    ),
  },
  {
    slug: "bonsai-business-website-and-learning-app",
    title: "Bonsai Business Website & Kids Learning App",
    date: "March 2, 2025",
    tagLine:
      "Building a dynamic website and cross-platform learning app for a local bonsai business",
    imgSrc: "/bonsai-website.png",
    imgDescription: "Screenshot of the bonsai business website homepage",
    summary:
      "Developed a modern, dynamic website for a local bonsai business, followed by a cross-platform learning app to teach kids about bonsai cultivation.",
    content: (
      <div className="space-y-6 mb-10">
        <Heading size="h1">
          From Website to App: Empowering a Bonsai Business with Tech
        </Heading>

        <p className="italic text-gray-600">
          What started as a simple website for a local bonsai business turned
          into a full-fledged cross-platform learning app for kids. Here is how
          I brought this project to life.
        </p>

        <section className="space-y-4">
          <Heading size="h2">
            <Computer className="inline-block mr-2" /> The Bonsai Business
            Website
          </Heading>
          <p>
            The project began with the creation of a modern, dynamic website for
            a local bonsai business. Built with <strong>ReactJS</strong> and
            deployed on <strong>Vercel</strong>, the website was designed to be
            both visually appealing and highly functional.
          </p>
          <ul className="list-disc list-inside space-y-2">
            <li>
              <strong>Admin Panel:</strong> Integrated <strong>Clerk</strong>{" "}
              for authentication, allowing the business owner to easily manage
              and update website content, including bonsai meeting details and
              blog posts.
            </li>
            <li>
              <strong>Database:</strong> Used <strong>MongoDB Atlas</strong> for
              storing dynamic content, ensuring scalability and reliability.
            </li>
            <li>
              <strong>Media Management:</strong> Leveraged{" "}
              <strong>Cloudinary</strong> for seamless image uploads and
              management, making it easy for the owner to add visuals to blog
              posts and event updates.
            </li>
          </ul>
          <p>
            The website not only showcased the business offerings but also
            provided a platform for the bonsai community to stay updated on
            events and learn more about bonsai care.
          </p>
        </section>

        <section className="space-y-4">
          <Heading size="h2">
            <Terminal className="inline-block mr-2" /> The Cross-Platform
            Learning App
          </Heading>
          <p>
            After the success of the website, the client approached me with a
            new idea: a cross-platform learning app to teach kids about bonsai
            cultivation. This was an exciting challenge that allowed me to
            expand my skills further.
          </p>
          <ul className="list-disc list-inside space-y-2">
            <li>
              <strong>Platform:</strong> Developed the app using{" "}
              <strong>React Native</strong> to ensure compatibility across both
              iOS and Android devices.
            </li>
            <li>
              <strong>Interactive Learning:</strong> Designed engaging,
              interactive lessons to teach kids about bonsai care, including
              watering schedules, pruning techniques, and the history of bonsai.
            </li>
            <li>
              <strong>Gamification:</strong> Added gamified elements like
              quizzes and achievement badges to keep kids motivated and engaged.
            </li>
            <li>
              <strong>Backend Integration:</strong> Connected the app to the
              existing <strong>MongoDB Atlas</strong> database to sync content
              updates from the website, ensuring consistency across platforms.
            </li>
          </ul>
          <p>
            The app was a hit, providing a fun and educational experience for
            kids while promoting the bonsai business to a new audience.
          </p>
        </section>

        <section className="space-y-4">
          <Heading size="h2">
            <Zap className="inline-block mr-2" /> Challenges and Learnings
          </Heading>
          <p>
            This project was a fantastic learning experience, but it was not
            without its challenges:
          </p>
          <ul className="list-disc list-inside space-y-2">
            <li>
              <strong>Content Management:</strong> Ensuring the admin panel was
              intuitive enough for the business owner to manage without
              technical expertise.
            </li>
            <li>
              <strong>Cross-Platform Compatibility:</strong> Addressing
              differences in UI/UX between iOS and Android to provide a seamless
              experience on both platforms.
            </li>
            <li>
              <strong>Engaging Young Users:</strong> Designing an app that was
              both educational and entertaining for kids required careful
              planning and creativity.
            </li>
          </ul>
          <p>
            Despite these challenges, the project was a success, and I gained
            valuable experience in full-stack development, cross-platform app
            development, and client collaboration.
          </p>
        </section>

        <p>
          This project was a perfect blend of creativity, technical skill, and
          client collaboration. It reinforced my passion for building solutions
          that not only solve problems but also create meaningful experiences
          for users. Whether it is a website or a learning app, I love bringing
          ideas to life through code.
        </p>
      </div>
    ),
  },
  {
    slug: "fit-focus",
    title: "FitFocus: A Streamlined Exercise App",
    date: "October 9, 2024",
    tagLine: "Simplifying the complex fitness app world",
    imgSrc: "/fitfocus.png",
    imgDescription: "FitFocus user interface showcasing its streamlined design",
    summary:
      "Frustrated by unnecessarily complex fitness apps, I embarked on a journey to create FitFocus - a simple, intuitive fullstack application that puts the focus back on your workout, not on navigating the app.",
    content: (
      <div className="space-y-6 mb-10">
        <Heading size="h1">
          Fit Focus: Simplifying Fitness Management for Everyone
        </Heading>

        <p className="italic text-gray-600">
          In a world of complex fitness apps, Fit Focus emerges as a breath of
          fresh air - because getting fit should not require a PhD in app
          navigation.
        </p>

        <section className="space-y-4">
          <Heading size="h2">
            <Dumbbell className="inline-block mr-2" /> The Genesis of Fit Focus
          </Heading>
          <p>
            Fit Focus was born out of frustration. As someone who just wanted to
            track workouts and calories without needing a user manual, I found
            myself drowning in a sea of overcomplicated fitness apps. So, I did
            what any reasonable developer would do - I built my own.
          </p>
        </section>

        <section className="space-y-4">
          <Heading size="h2">
            <Layers className="inline-block mr-2" /> Simplicity is the Ultimate
            Sophistication
          </Heading>
          <p>At its core, Fit Focus is about doing a few things really well:</p>
          <ul className="list-disc list-inside space-y-2">
            <li>
              Easy-to-use routine management, because your workout
              shouldn&apos;t feel like solving a puzzle
            </li>
            <li>
              A straightforward exercise library, no PhD in anatomy required
            </li>
            <li>
              Simple calorie tracking, math should not be part of your diet
            </li>
            <li>Weekly planning that does not overcomplicate your life</li>
          </ul>
        </section>

        <section className="space-y-4">
          <Heading size="h2">
            <Terminal className="inline-block mr-2" /> The Tech Behind the
            Simplicity
          </Heading>
          <p>
            Building Fit Focus was an exercise in restraint. Here&apos;s
            what&apos;s under the hood:
          </p>
          <ul className="list-disc list-inside space-y-2">
            <li>
              React for a snappy, responsive frontend, because waiting for your
              fitness app to load doesn&apos;t count as cardio
            </li>
            <li>
              Django powering our backend, Python: the language of fitness...
              and everything else
            </li>
            <li>
              SQLite for data storage, proving you don&apos;t need a heavyweight
              database to lift heavy
            </li>
            <li>
              Tailwind CSS for styling, making our app look good without the
              bloat - if only getting in shape was this easy
            </li>
          </ul>
        </section>

        <section className="space-y-4">
          <Heading size="h2">
            <Zap className="inline-block mr-2" /> Challenges: Keeping It Simple
            Isn&apos;t Always Simple
          </Heading>
          <p>The journey was not without its hurdles:</p>
          <ul className="list-disc list-inside space-y-2">
            <li>
              Resisting the urge to add &quot;just one more feature&quot;
              (feature creep is the junk food of development)
            </li>
            <li>
              Designing an intuitive UI that doesn&apos;t need a tutorial (turns
              out, simplicity is complicated)
            </li>
            <li>
              Balancing simplicity with functionality (because too simple is
              just a notebook)
            </li>
          </ul>
        </section>

        <section className="space-y-4">
          <Heading size="h2">
            <Utensils className="inline-block mr-2" /> The Calorie Tracking
            Conundrum
          </Heading>
          <p>
            Implementing calorie tracking without overwhelming users was like
            trying to count calories at a buffet - tricky, but not impossible.
            We opted for a straightforward input system, focusing on total daily
            intake rather than breaking down every macronutrient. It&apos;s not
            for competitive bodybuilders, but for the average Joe trying to keep
            an eye on their diet, it is just right.
          </p>
        </section>

        <section className="space-y-4">
          <Heading size="h2">
            <Calendar className="inline-block mr-2" /> Looking Ahead: The Future
            of Fit Focus
          </Heading>
          <p>
            As Fit Focus grows, our commitment to simplicity remains. Future
            plans include:
          </p>
          <ul className="list-disc list-inside space-y-2">
            <li>
              Basic progress tracking (because seeing your gains shouldn&apos;t
              require a statistics degree)
            </li>
            <li>
              Optional reminder notifications (for those who need a gentle
              nudge, not a drill sergeant)
            </li>
            <li>
              A mobile app (because your fitness journey doesn&apos;t stop at
              your desktop)
            </li>
          </ul>
        </section>

        <p>
          Fit Focus isn&apos;t just an app, it&apos;s a philosophy. It&apos;s
          about making fitness accessible, manageable, and maybe even enjoyable.
          Because at the end of the day, the best fitness app is the one
          you&apos;ll actually use. And if we can help more people take that
          first step towards a healthier lifestyle without feeling overwhelmed,
          well, that&apos;s a workout for the heart we can all benefit from.
        </p>
      </div>
    ),
  },
  {
    slug: "ergo-board-progress",
    title: "Ergo Keyboard Experimentation",
    date: "September 6, 2024",
    tagLine: "Relieving my wrists with a new layout, the process.",
    imgSrc: "/iris.jpg",
    imgDescription: "Temp ergo keyboard for testing",
    summary:
      "As I begin my carreer as a developer I would like to take care of my wrists for the forseable future, so I am going ergo!",
    content: (
      <div className="space-y-6 mb-10">
        <Heading size="h1">Switching To My Perfect Keyboard Layout</Heading>
        <p className="italic text-gray-600">
          Yes, I know that I already have a perfect keyboard post on here but I
          love tinkering too much.
        </p>
        <section className="space-y-4">
          <h2 className="text-2xl font-bold">
            The Journey Begins: Testing the Iris 58
          </h2>
          <p>
            As I embark on my career as a developer, I&apos;ve become
            increasingly aware of the importance of ergonomics. With countless
            hours spent typing, taking care of my wrists has become a top
            priority. This realization led me down the fascinating rabbit hole
            of ergonomic keyboards, and I&apos;m excited to share my latest
            experiment with you.
          </p>
          <p>
            My current project involves testing an Iris 58 layout. For those
            unfamiliar, the Iris is a split ergonomic keyboard design
            that&apos;s gained popularity in the mechanical keyboard community.
            The 58 refers to the number of keys, offering a compact yet
            functional layout.
          </p>
          <p>
            To simplify the initial build and testing process, I&apos;ve
            connected the halves of the keyboard. This temporary setup allows me
            to get a feel for the layout without committing to a full, polished
            build just yet.
          </p>
        </section>
        <section className="space-y-4">
          <h2 className="text-2xl font-bold">
            The Test Build: Function Over Form
          </h2>
          <p>
            My current test board might not win any beauty contests, but it
            serves a crucial purpose. By creating this prototype, I can
            thoroughly evaluate the Iris 58 layout before investing time and
            resources into a more refined version.
          </p>
          <div className="my-6">
            <Image
              src="/handwire.jpg"
              alt="Handwiring of the Iris 58 test board"
              width={800}
              height={600}
              className="w-full rounded-lg shadow-md"
            />
            <p className="text-sm text-gray-600 mt-2 italic">
              A peek at the handwiring of my Iris 58 test board. It&apos;s not
              pretty, but it gets the job done!
            </p>
          </div>
          <p>
            As you can see from the image above, I&apos;ve done some basic
            handwiring to get this test board functional. It&apos;s a bit messy,
            but it allows me to:
          </p>
          <ul className="list-disc pl-6">
            <li>Assess the comfort and ergonomics of the split design</li>
            <li>Experiment with different key mappings and layers</li>
            <li>
              Determine if the 58-key layout meets all my needs as a developer
            </li>
            <li>
              Make informed decisions about potential modifications for the
              final build
            </li>
          </ul>
        </section>
        <section className="space-y-4">
          <h2 className="text-2xl font-bold">Looking Ahead: The Dream Build</h2>
          <p>
            Assuming the test goes well, my next step will be to create a sleek,
            low-profile version of this keyboard. Here&apos;s what I have in
            mind:
          </p>
          <ul className="list-disc pl-6">
            <li>A custom PCB for a clean, professional look</li>
            <li>Full split design for maximum ergonomic benefit</li>
            <li>Choc switches for a super-low profile</li>
            <li>Wireless connectivity for a clutter-free desk setup</li>
          </ul>
          <p>
            Stay tuned for updates as I progress through this ergonomic keyboard
            journey.
          </p>
        </section>
      </div>
    ),
  },
  {
    slug: "multi-method-ndi-detection-framework",
    title: "Multi-Method NDI Detection Framework",
    date: "March 24, 2024",
    tagLine: "Enhancing near-duplicate image detection with a layered approach",
    imgSrc: "/thesis.png",
    imgDescription:
      "Component Diagram of the Multi-Method NDI Detection Framework",
    summary:
      "This thesis project addresses the challenge of near-duplicate image (NDI) detection by proposing a layered architecture framework that combines multiple algorithms for enhanced flexibility and simplicity.",
    content: (
      <div className="space-y-6 mb-10">
        <Heading size="h1">
          Revolutionizing Image Management: A Multi-Method NDI Detection
          Framework
        </Heading>

        <p className="italic text-gray-600">
          This project formed as part of my bachelor&apos;s thesis, marking the
          completion of my software technology degree.
        </p>

        <section className="space-y-4">
          <Heading size="h2">
            <Camera className="inline-block mr-2" /> The Digital Dilemma
          </Heading>
          <p>
            In our increasingly digital world, we&apos;re drowning in a sea of
            images. From social media to professional archives, the sheer volume
            of visual content is staggering. But within this lies a hidden
            challenge: near-duplicate images (NDIs). These
            similar-but-not-identical pictures clutter our storage, confuse our
            searches, and complicate our content management. How do we tackle
            this dilemma?
          </p>
        </section>

        <section className="space-y-4">
          <Heading size="h2">
            <Layers className="inline-block mr-2" /> A Layered Solution to a
            Complex Problem
          </Heading>
          <p>
            Enter the Multi-Method NDI Detection Framework. This approach
            doesn&apos;t just use one algorithm it harnesses the power of
            multiple detection methods in a layered architecture. Think of it as
            a team of experts, each bringing their unique strengths to the
            table, working in harmony to spot those elusive NDIs. Some are
            faster but less accurate and other the opposite.
          </p>
          <Image src="/thesis_model.png" alt="Thesis model" width={800} height={400} className="w-2/3" />
          <ul className="list-disc list-inside space-y-2">
            <li>Combines multiple algorithms for enhanced flexibility</li>
            <li>
              Retains the benefits of each method while simplifying the overall
              process
            </li>
            <li>Adaptable to various image datasets and use cases</li>
          </ul>
        </section>

        <section className="space-y-4">
          <Heading size="h2">
            <Zap className="inline-block mr-2" /> From Theory to Practice
          </Heading>
          <p>
            But a framework is only as good as its results. That&apos;s why we
            put our Multi-Method approach through its paces:
          </p>
          <ul className="list-disc list-inside space-y-2">
            <li>Extensive testing across diverse image datasets</li>
            <li>
              Fine-tuning of algorithm combinations for optimal performance
            </li>
            <li>Rigorous accuracy and adaptability assessments</li>
          </ul>
          <p>
            The verdict? Impressive accuracy, remarkable adaptability, and a
            system that&apos;s both more efficient and easier to customize.
            We&apos;ve turned a complex problem into a streamlined solution,
            proving that sometimes, the best way to solve a puzzle is to look at
            it from multiple angles.
          </p>
          <Heading size="h3">
            This is how simple it is to build using this system
          </Heading>
          <CodeBlock
            code={`# Import modules
from Layers.layers import Layers
from Phash.phash import Phash
from SURF.surf import SURF
from SIFT.sift import SIFT

image_paths = get_image_paths(path)

layers = [Phash(), SURF(), SIFT()]
layered_architecture = Layers(raw_layers=layers, accuracy_calculator=None)

layered_architecture.run(test_paths)`}
            language="python"
          />
        </section>
        <section className="space-y-4">
          <Heading size={"h2"}>
            <Hammer className="inline-block mr-2" /> Areas of improvement
          </Heading>
          <p>
            While this framework tends to lead to less resource heavy detection
            models, still for a large amount of images a lot of RAM at least and
            maybe much time aswell are needed since image hashes are stored in
            RAM.
          </p>
        </section>
      </div>
    ),
  },
  {
    slug: "py-deck-linux-stream-deck-gui",
    title: "Py-Deck: Linux GUI for Stream Deck",
    date: "October 15, 2023",
    tagLine: "Extending Stream Deck support to Linux with a custom GUI",
    imgSrc: "/gui.png",
    imgDescription: "Py-Deck GUI interface for Stream Deck configuration",
    summary:
      "Py-Deck is a custom GUI application developed to manage Stream Deck on Linux, enabling easy configuration and powerful command execution capabilities.",
    content: (
      <div className="space-y-6 mb-10">
        <Heading size="h1">
          Py-Deck: Bringing Stream Deck Magic to Linux
        </Heading>

        <p className="italic text-gray-600">
          When Linux love meets Stream Deck dreams, Py-Deck is born - a GUI that
          bridges the gap between open-source passion and productivity
          powerhouse.
        </p>

        <section className="space-y-4">
          <Heading size="h2">
            <Terminal className="inline-block mr-2" /> The Linux Dilemma
          </Heading>
          <p>
            As a die-hard Linux user, I faced a common problem: my beloved
            Elgato Stream Deck sat unused, unsupported by my OS of choice. But
            in the true spirit of open-source, I wasn&apos;t about to let that
            stop me.
          </p>
        </section>

        <section className="space-y-4">
          <Heading size="h2">
            <Zap className="inline-block mr-2" /> From CLI to GUI: A Journey
          </Heading>
          <p>
            I discovered an open-source project that brought basic Stream Deck
            functionality to Linux. It was a start, but I craved more - a
            user-friendly interface to unlock the full potential of this
            button-laden beast.
          </p>
        </section>

        <section className="space-y-4">
          <Heading size="h2">
            <Layers className="inline-block mr-2" /> Crafting the Solution
          </Heading>
          <p>
            Enter Py-Deck: a GUI built with tkinter, interfacing seamlessly with
            the underlying Stream Deck code through JSON files. But it became so
            much more than just pretty buttons:
          </p>
          <ul className="list-disc list-inside space-y-2">
            <li>
              Easy configuration for Stream Deck newbies and veterans alike
            </li>
            <li>
              The power to execute terminal commands at the push of a button
            </li>
            <li>
              A bridge between the tactile world of hardware and the flexibility
              of Linux
            </li>
          </ul>
        </section>

        <section className="space-y-4">
          <Heading size="h2">
            <Server className="inline-block mr-2" /> Unexpected Power
          </Heading>
          <p>
            The true &quot;aha!&quot; moment? Setting up a button to wake my old
            Dell PowerEdge server from its closet slumber. Suddenly, Py-Deck
            wasn&apos;t just a Stream Deck interface - it was a control center
            for my entire home tech ecosystem.
          </p>
        </section>

        <p>
          Py-Deck is more than just a project - it&apos;s a testament to the
          Linux community&apos;s ingenuity and the unexpected joy of making
          hardware dance to the Linux tune. Who knew that a few lines of Python
          could bridge worlds and bring a smile every time I press that
          custom-configured button?
        </p>
      </div>
    ),
  },
  {
    slug: "gitrekt-react-electron-app",
    title: "GitRekt: A React-Electron Git Management Tool",
    date: "August 18, 2024",
    tagLine:
      "Exploring React and Electron integration for desktop app development",
    imgSrc: "/gitrekt-react-components.png",
    imgDescription: "GitRekt application interface showing React components",
    summary:
      "GitRekt, a Git management tool, was developed to deepen understanding of React and modern web development practices. This project combines React, Electron, and D3.js to create a powerful desktop application for Git visualization and management.",
    content: (
      <div className="space-y-6 mb-10">
        <Heading size="h1">
          GitRekt: Where React Meets Electron for Git Mastery
        </Heading>

        <p className="italic text-gray-600">
          Dive into the fusion of web technologies and desktop power with
          GitRekt - a journey through React, Electron, and the art of Git
          visualization.
        </p>

        <section className="space-y-4">
          <Heading size="h2">
            <Github className="inline-block mr-2" /> The Genesis of GitRekt
          </Heading>
          <p>
            GitRekt was a challenge. A test for myself to combine React&apos;s
            flexibility with Electron&apos;s desktop capabilities. The mission?
            Create a Git management tool.
          </p>
        </section>

        <section className="space-y-4">
          <Heading size="h2">
            <Layers className="inline-block mr-2" /> Building Blocks of
            Innovation
          </Heading>
          <p>Our toolkit was a web developer&apos;s dream:</p>
          <ul className="list-disc list-inside space-y-2">
            <li>React and Next.js for a robust, responsive UI</li>
            <li>Electron for bridging the web-desktop divide</li>
            <li>D3.js for bringing Git graphs to life</li>
            <li>
              Electron&apos;s IPC for seamless frontend-system communication
            </li>
          </ul>
        </section>

        <section className="space-y-4">
          <Heading size="h2">
            <Zap className="inline-block mr-2" /> Overcoming the Challenges
          </Heading>
          <p>
            Building GitRekt was like solving a complex puzzle, with each piece
            presenting its own unique challenge:
          </p>
          <ul className="list-disc list-inside space-y-2">
            <li>Mastering state management in a desktop environment</li>
            <li>
              Crafting a seamless user experience across different operating
              systems
            </li>
            <li>Optimizing performance for large Git repositories</li>
            <li>Integrating D3.js visualizations with React components</li>
          </ul>
        </section>

        <section className="space-y-4">
          <Heading size="h2">
            <Terminal className="inline-block mr-2" /> The Power of IPC
          </Heading>
          <p>
            One of the most exciting breakthroughs was harnessing
            Electron&apos;s Inter-Process Communication (IPC). This opened up a
            world of possibilities:
          </p>
          <ul className="list-disc list-inside space-y-2">
            <li>Reading local Git repositories directly from the filesystem</li>
            <li>
              Saving user configurations to disk for a persistent experience
            </li>
            <li>
              Executing Git commands with the power of a native application
            </li>
          </ul>
        </section>

        <p>
          GitRekt isn&apos;t just an application; it&apos;s a testament to the
          power of modern web technologies in desktop development. It stands as
          proof that with the right tools and a bit of creativity, we can create
          powerful, cross-platform applications that bring the best of both
          worlds - web and desktop - together.
        </p>
      </div>
    ),
  },
  {
    slug: "picpurge-duplicate-image-detection",
    title: "PicPurge: Intelligent Duplicate Image Detection and Sorting",
    date: "June 4, 2023",
    tagLine:
      "Automating image organization with ML-powered duplicate detection",
    imgSrc: "/picpurge.gif",
    imgDescription:
      "PicPurge interface demonstrating duplicate image detection",
    summary:
      "PicPurge is a Python script that facilitates the identification and removal of duplicate images within a designated directory, as well as image sorting using Machine Learning.",
    content: (
      <div className="space-y-6 mb-10">
        <Heading size="h1">
          PicPurge: Taming the Wild West of Digital Photo Libraries
        </Heading>

        <p className="italic text-gray-600">
          Born from my wish to help and a programmer&apos;s frustration,
          PicPurge is the answer to the age-old question: &quot;Why do I have 5
          copies of the same photo?&quot;
        </p>

        <section className="space-y-4">
          <Heading size="h2">
            <Eraser className="inline-block mr-2" /> The Digital Clutter
            Conundrum
          </Heading>
          <p>
            It all started with my mom&apos;s photo collection - a digital
            hoarder&apos;s dream (or nightmare). Duplicates upon duplicates,
            eating up precious storage space and making finding that one perfect
            shot like searching for a needle in a haystack... made of more
            needles.
          </p>
        </section>

        <section className="space-y-4">
          <Heading size="h2">
            <Zap className="inline-block mr-2" /> Enter PicPurge: The Duplicate
            Destroyer
          </Heading>
          <p>
            PicPurge isn&apos;t just a script; it&apos;s a one-stop shop for
            bringing order to chaos:
          </p>
          <ul className="list-disc list-inside space-y-2">
            <li>
              Intelligent duplicate detection using advanced image hashing
            </li>
            <li>
              Machine Learning-powered image sorting (because why stop at just
              finding duplicates?)
            </li>
            <li>A user-friendly GUI for those who fear the command line</li>
          </ul>
        </section>

        <section className="space-y-4">
          <Heading size="h2">
            <Layers className="inline-block mr-2" /> The Tech Behind the Magic
          </Heading>
          <p>
            Building PicPurge was like creating a Swiss Army knife for photo
            management:
          </p>
          <ul className="list-disc list-inside space-y-2">
            <li>Python: The backbone of our duplicate-busting operation</li>
            <li>TensorFlow: Bringing AI smarts to image sorting</li>
            <li>
              Image hashing algorithms: For finding those sneaky near-duplicates
            </li>
            <li>Tkinter: Making it all accessible with a sleek GUI</li>
          </ul>
        </section>

        <p>
          PicPurge isn&apos;t just about clearing space; it&apos;s about
          rediscovering lost memories, bringing order to digital chaos, and
          maybe, just maybe, saving a few family relationships along the way.
          Because let&apos;s face it, nobody needs 5 copies of that blurry
          holiday photo - but the one perfect shot? That&apos;s worth keeping.
        </p>
      </div>
    ),
  },
  {
    slug: "custom-keyboard-endeavour",
    title: "Custom Keyboard Endeavour",
    date: "August 31, 2024",
    tagLine: "Designing and building a personalized keyboard from scratch",
    imgSrc: "/streamdeck.jpg",
    imgDescription: "Custom-designed and 3D-printed keyboard",
    summary:
      "This project involved designing, 3D printing, and programming a custom keyboard to create a medium to small keyboard with a personalized layout.",
    content: (
      <div className="space-y-6 mb-10">
        <Heading size="h1">
          The Custom Keyboard Chronicles: A Tale of Keys and 3D Printing
        </Heading>

        <p className="italic text-gray-600">
          When off-the-shelf just won&apos;t cut it, sometimes you have to take
          matters into your own hands... or should I say, under your own
          fingertips?
        </p>

        <section className="space-y-4">
          <Heading size="h2">
            <Keyboard className="inline-block mr-2" /> The Quest for the Perfect
            Keyboard
          </Heading>
          <p>
            It began with a simple realization: small keyboards lacked keys I
            needed, and standard ones were too bulky. Thus began my quest for
            the Goldilocks of keyboards - not too big, not too small, but just
            right.
          </p>
        </section>

        <section className="space-y-4">
          <Heading size="h2">
            <Layers className="inline-block mr-2" /> From Digital to Physical:
            The Design Process
          </Heading>
          <p>
            Armed with FreeCAD and a dream, I set out to design my perfect
            keyboard:
          </p>
          <ul className="list-disc list-inside space-y-2">
            <li>Crafting the ideal layout for maximum efficiency</li>
            <li>Ensuring compatibility with the mighty Raspberry Pi Pico</li>
            <li>
              Designing for 3D printability (because who doesn&apos;t love the
              smell of melted plastic in the morning?)
            </li>
          </ul>
        </section>

        <section className="space-y-4">
          <Heading size="h2">
            <Hammer className="inline-block mr-2" /> Bringing It to Life: The
            Build Process
          </Heading>
          <p>
            With the design complete, it was time to bring this keyboard into
            the real world:
          </p>
          <ul className="list-disc list-inside space-y-2">
            <li>
              3D printing the chassis (and learning the true meaning of
              patience)
            </li>
            <li>
              Hand-wiring each key (a meditative process, if you ignore the
              occasional burnt finger)
            </li>
            <li>Programming with KMK, because even keyboards need a brain</li>
          </ul>
        </section>

        <p>
          The result? A keyboard that&apos;s more than just a input device -
          it&apos;s a reflection of my workflow, a testament to DIY spirit, and
          a conversation starter all rolled into one. Plus, it&apos;s the only
          keyboard in the world that&apos;s exactly &apos;my type&apos;.
        </p>
      </div>
    ),
  },
  {
    slug: "self-hosting-journey",
    title: "My Self-Hosting Journey",
    date: "September 17, 2022",
    tagLine:
      "Building a personal cloud infrastructure for independence from commercial services",
    imgSrc: "/heimdall.png",
    imgDescription: "Heimdall dashboard showing self-hosted services",
    summary:
      "This post chronicles a three-year journey of self-hosting various services, from file syncing and media streaming to experimenting with virtualization and VPN setups.",
    content: (
      <div className="space-y-6 mb-10">
        <Heading size="h1">
          The Self-Hosting Saga: Breaking Free from the Cloud
        </Heading>

        <p className="italic text-gray-600">
          Three years ago, I embarked on a journey to liberate myself from the
          shackles of commercial cloud services. Little did I know, I was about
          to become a part-time sys-admin, full-time tech enthusiast.
        </p>

        <section className="space-y-4">
          <Heading size="h2">
            <Server className="inline-block mr-2" /> From Novice to Know-How
          </Heading>
          <p>
            Starting with more enthusiasm than expertise, I dove headfirst into
            the world of self-hosting. It was a baptism by fire, filled with
            late nights, configuration files, and the occasional accidental
            server crash.
          </p>
        </section>

        <section className="space-y-4">
          <Heading size="h2">
            <Layers className="inline-block mr-2" /> Building My Digital Empire
          </Heading>
          <p>
            Over time, my self-hosted setup grew into a veritable smorgasbord of
            services:
          </p>
          <ul className="list-disc list-inside space-y-2">
            <li>TrueNAS: The foundation of my digital fortress</li>
            <li>
              Nextcloud: Because why use Dropbox when you can drop it on your
              own box?
            </li>
            <li>Plex: Turning my media collection into my personal Netflix</li>
            <li>
              Proxmox on an old Dell server: Because who needs peace and quiet
              when you can have a mini data center in your closet?
            </li>
          </ul>
        </section>

        <section className="space-y-4">
          <Heading size="h2">
            <Zap className="inline-block mr-2" /> The Challenges and Triumphs
          </Heading>
          <p>
            Self-hosting isn&apos;t always smooth sailing. There were
            challenges:
          </p>
          <ul className="list-disc list-inside space-y-2">
            <li>Battling with port forwarding (and winning, mostly)</li>
            <li>
              Learning the art of quiet cooling for servers in small spaces
            </li>
            <li>
              Explaining to my girlfriend why the closet sounds like a jet
              engine
            </li>
            <li>
              Setting up a VPN for secure access, because paranoia is just good
              sense in IT
            </li>
          </ul>
        </section>

        <p>
          Today, my self-hosted setup is more than just services - it&apos;s a
          testament to digital independence, a playground for continuous
          learning, and yes, sometimes still a source of unexpected 3 AM wake-up
          calls. But would I trade it for the simplicity of commercial cloud
          services? Not a chance.
        </p>
      </div>
    ),
  },
  {
    slug: "linux-transition-journey",
    title: "My Linux Transition Journey",
    date: "October 20, 2022",
    tagLine: "From Windows to Ubuntu to Arch: A personal Linux evolution",
    imgSrc: "/Arch.png",
    imgDescription: "Customized Arch Linux desktop environment",
    summary:
      "This post details a three-year journey of transitioning to Linux, starting with Ubuntu and eventually settling on Arch, along with a switch to Neovim for development.",
    content: (
      <div className="space-y-6 mb-10">
        <Heading size="h1">
          The Linux Chronicles: From Windows Exile to Arch Enlightenment
        </Heading>

        <p className="italic text-gray-600">
          Three years ago, I took my first step into the world of Linux. Little
          did I know, I was embarking on a journey that would transform not just
          my operating system, but my entire approach to computing.
        </p>

        <section className="space-y-4">
          <Heading size="h2">
            <Computer className="inline-block mr-2" /> The Ubuntu Initiation
          </Heading>
          <p>
            Like many Linux newcomers, I started with Ubuntu. &quot;It just
            works,&quot; they said. And it did... until I broke it. But in
            breaking it, I learned more about Linux than any tutorial could
            teach me.
          </p>
        </section>

        <section className="space-y-4">
          <Heading size="h2">
            <Layers className="inline-block mr-2" /> The Arch Ascension
          </Heading>
          <p>
            As my skills grew, so did my curiosity. Enter Arch Linux - a distro
            that doesn&apos;t hold your hand; it practically dares you to make
            it work. The installation process was less like following a recipe
            and more like conducting a symphony of command-line instructions.
          </p>
          <ul className="list-disc list-inside space-y-2">
            <li>
              Embracing the AUR (Arch User Repository) - a treasure trove of
              packages
            </li>
            <li>Living on the bleeding edge with rolling releases</li>
            <li>Customizing every aspect of my system (because why not?)</li>
          </ul>
        </section>

        <section className="space-y-4">
          <Heading size="h2">
            <Terminal className="inline-block mr-2" /> The Neovim Nirvana
          </Heading>
          <p>
            But why stop at the operating system? I decided to go all-in and
            switch from VSCode to Neovim. It wasn&apos;t about being a
            minimalist; it was about pushing my limits:
          </p>
          <ul className="list-disc list-inside space-y-2">
            <li>Mastering Vim motions</li>
            <li>Customizing my Neovim setup</li>
            <li>
              Realizing that, somehow, typing :wq feels more satisfying than
              clicking a save button
            </li>
          </ul>
        </section>

        <p>
          Today, my Arch Linux system, with its meticulously crafted Neovim
          setup, isn&apos;t just a development environment - it&apos;s a
          reflection of my journey, a testament to the power of open-source, and
          a daily reminder that in the world of tech, learning never stops. And
          yes, I do use Arch, btw.
        </p>
      </div>
    ),
  },
];

export function getPostBySlug(slug) {
  return posts.find((post) => post.slug === slug);
}

export function getAllPosts() {
  return posts;
}
