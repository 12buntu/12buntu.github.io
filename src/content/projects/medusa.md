---
title: MEDUSA
subtitle: Modular, Expandable, Discovery and Understanding Synthesis Apparatus
summary: An automated system of valves and syringe pumps for liquid and gas transfers under nitrogen, built to speed up polymer-synthesis experiments.
date: 2026-12-23
tags: [lab automation, python, flask, raspberry pi, rs-485]
demo: https://12buntu.github.io/medusa-demos-site/
repos:
  - https://github.com/ddomlab/medusa-apps
  - https://github.com/ddomlab/medusa-server
  - https://github.com/12buntu/medusa-demos-site
featured: true
draft: false
---

<div class="skills">

**Role**

Sole developer

**Skills**

- Laboratory automation
- RS-485 device integration
- Python
- Flask
- Raspberry Pi
- Gravimetric calibration
- Chemical compatibility

</div>

<figure class="zoom">

![Diagram of the MEDUSA hardware. A syringe pump connects to reagent, waste and rinse solvent bottles, and to two rotary selector valves that feed reaction vials on a hotplate. A nitrogen and vacuum manifold connects to each vial and to the pump.](./medusa/hardware.png)

<figcaption>How the hardware connects. The syringe pump sends liquid through two selector valves to the vials, and the manifold supplies nitrogen or vacuum.</figcaption>
</figure>

The *MEDUSA* is the main project I have worked on throughout my undergraduate career. At its core, it is a system of controllable valves and syringe pumps, connected to a Schlenk line, designed to enable automated liquid and gas transfers between source containers and vials, all under a nitrogen environment. This implementation of the *MEDUSA* is intended to accelerate polymer-synthesis experiments and enable high-throughput experimentation. Because many variations of an experiment can be run in parallel, large parameter spaces can be systematically explored.

This implementation of the *MEDUSA* is based on the work done at the [Matter Lab](https://matter.toronto.edu/), which provided device drivers, path-planning and volume tracking code, and guidance choosing hardware components ([paper](https://doi.org/10.1016/j.device.2024.100567), [GitLab repository](https://gitlab.com/aspuru-guzik-group/self-driving-lab)). This project was funded by and conducted in the [Data Driven Organic Materials Lab](https://ddomlab.org/).

<div class="gallery">

<figure class="zoom">

![Fume hood holding a glass Schlenk line, a black gas manifold, two selector valves, a syringe pump, control electronics and a hotplate with vials](./medusa/full-setup.jpg)

<figcaption>The full setup in the fume hood.</figcaption>
</figure>

<figure class="zoom">

![Round flask of yellow solution next to a rack of capped vials, with many clear tubes running to them](./medusa/solution-flask.jpg)

<figcaption>A solution flask beside the vials, with the gas manifold above.</figcaption>
</figure>

<figure class="zoom">

![Ring of red-capped vials in a blue heating block, each pierced by needles joined to thin liquid lines and wider gas lines](./medusa/vials-hotplate.jpg)

<figcaption>Vials on the hotplate, connected to the liquid and gas lines.</figcaption>
</figure>

</div>

## Making the system robust

**Problem:** Toluene, a common solvent in polymer synthesis, degrades many plastics. Although the valves had ceramic wetted surfaces, incidental exposure to solvent led to swelling and fracture in the PPS-plastic front plates.

<figure>

![A selector valve whose black plastic front plate has cracked and broken away, exposing the ceramic face underneath](./medusa/broken-valve.jpg)

<figcaption>A fractured PPS front plate, with the ceramic face visible underneath.</figcaption>
</figure>

**What I did:** I selected FEP tubing and PEEK or PTFE fittings to ensure that wetted surfaces would not degrade. After the incidental exposure caused the PPS front-plates to break, I worked with Runze, our supplier, to obtain all-ceramic equivalents.

**Result:** The swelling problem has been eliminated, returning the system to functionality, and specific material-selection guidelines for future developers have been written to ensure all future materials are compatible.

## Recovering failed experiments

**Problem:** An error in the device driver, a result of small differences between the pump used in our lab and the pump used by the driver developers, caused the control code to send a negative value as the syringe pump's target position. This led to a crash during a multi-day experiment while nobody was able to physically go to the lab.

**What I did:** Accessing the logs remotely, I was able to trace the specific error and write a patch to the pump driver. After updating code on the device remotely, I was able to modify the experiment script and resume from the point at which the error occurred.

**Result:** Most replicates were recovered and yielded results.

## Making transfers accurate

**Problem:** About 0.2-0.6 mL of liquid per tubing segment stays in the tubing and valves between each vessel and the pump, "<button type="button" class="popup-link" popovertarget="dead-volume">dead volume</button>," which increases error, especially in small transfers. The typical solution, pushing gas through the system to ensure all liquid is dispensed, does not provide accurate results for organic solvents.

<div id="dead-volume" class="popup" popover role="dialog" aria-label="How dead volume is tracked">
<button type="button" class="popup-close" popovertarget="dead-volume" popovertargetaction="hide">Close</button>
<div class="popup-scroll" tabindex="0" role="region" aria-label="Dead volume diagram">

![Three-step diagram of dead-volume tracking. First, the pump draws 1.4 mL for a 1.0 mL request, because the lines hold 0.4 mL. Second, 1.0 mL arrives in vial 1 and the extra 0.4 mL stays in the lines. Third, for vial 2 the pump draws only 1.1 mL, because most of the path already holds the reagent.](./medusa/dead-volume.png)

</div>
</div>

**What I did:** I modeled this dead volume from the tubing length, diameter, and valve internals, and wrote software to track which liquid was in each line. I verified the efficacy of this solution by performing gravimetric calibrations, and created an interface for researchers to configure line-length and dead-volume parameters.

**Result:** A well-calibrated system that typically has an error below 10-15 μL.

<figure class="zoom">

![Two scatter plots of requested volumes from 0.1 to 0.6 mL. Delivered volume follows the exact-match line closely. Errors range from about -17 to +12 microliters for first transfers through an unprimed line. For second transfers through a primed line, most are within 6 microliters and the largest is -13.](./medusa/calibration.svg)

<figcaption>An example calibration data run, shown for illustration. Dioxane transfers were weighed and converted to volume. Two transfers left out of the original error analysis are not plotted.</figcaption>
</figure>

## Making it usable by other researchers

**Problem:** Running an experiment required SSH access to the Raspberry Pi, writing Python code, and hand-editing a JSON file describing every device connection. Small mismatches with the physical setup caused errors that were difficult to trace.

**What I did:** I built three web apps:

- A visual editor for the device connection graph
- A <button type="button" class="popup-link" popovertarget="yaml-format">YAML procedure format</button>, interpreter, and editor, with timed stages and replicate groups.
- A run interface that simulates experiments, executes them, shows live device state and logs, restarts from a chosen step, and uploads records to the electronic lab notebook

<div id="yaml-format" class="popup" popover role="dialog" aria-label="How the YAML procedure format works">
<button type="button" class="popup-close" popovertarget="yaml-format" popovertargetaction="hide">Close</button>
<div class="popup-scroll" tabindex="0" role="region" aria-label="YAML format diagram">

![Diagram of the YAML interpreter working through one stage. It reads the init stage, finds the treatments that match it, makes a transfer for each vial, fills in default settings from the metadata, copies the heat and stir action, then moves on to the end stage. The result is a compiled YAML file listing every step.](./medusa/yaml-format.png)

</div>
</div>

<figure class="zoom">

![Graph editor showing a pump connected to two valves, which branch out to vials](./medusa/graph-editor.png)

<figcaption>The visual editor for the device connection graph.</figcaption>
</figure>

<figure class="zoom">

![YAML editor with a form for stages and actions beside the generated YAML](./medusa/yaml-editor.png)

<figcaption>The YAML procedure editor, with the generated file on the right.</figcaption>
</figure>

<figure class="zoom">

![Run interface showing experiment status, a manual intervention prompt and launch controls](./medusa/run-interface.png)

<figcaption>The run interface, paused for a manual step.</figcaption>
</figure>

You can try all three interfaces in the [live demo](https://12buntu.github.io/medusa-demos-site/). It runs in your browser with a simulated server, so no hardware is connected. The code is on GitHub: [medusa-apps](https://github.com/ddomlab/medusa-apps), [medusa-server](https://github.com/ddomlab/medusa-server) and the [demo site](https://github.com/12buntu/medusa-demos-site).

I used Anthropic's Claude models to accelerate interface development. The specific workflow changed a lot as tools advanced and I learned to improve my ability to use them. I would typically consult researchers to identify sources of unnecessary friction, determine if they could be reasonably eliminated by an interface change, plan the specific additional feature or workflow improvement, describe the proposed interface/API change as a prompt in Claude Code, and allow Claude to write it into an interface feature. Afterwards, I would carefully test it to ensure that the feature worked as expected and did not introduce unexpected bugs.

**Results:** Three new users have begun writing procedures using the new visual interfaces, and the interfaces have rapidly accelerated hardware and accuracy debugging. Many new debugging and calibration procedures have been run with this new interface, and at least two synthesis experiments have been completed.

## Remote access

**The problem:** By default, only devices on the university's network could remotely access the Raspberry Pi, either directly by SSH or through the web interface. This introduced a barrier for researchers to check on the system remotely, and required that new users have SSH keys added to the Pi.

**What I did:** I implemented the use of Tailscale for authentication and device management in the lab. I onboarded researchers, taught them how to authenticate and add new users, and added all in-lab devices to the Tailnet.

**Result:** The MEDUSA is now easily controlled from anywhere in the world. Additionally, other researchers have begun to use Tailscale to connect other automated lab devices.

## In progress: automated gas control

**Goal:** Switch each vial or group of vials between inert gas flow and vacuum.

**Challenge:** Normally closed solenoid valves draw too much current and run hot, posing a safety risk. Additionally, the large size of these valves makes it difficult to fit many of them into a single fume hood.

**Next step:** I am comparing a replacement relay board, hit-and-hold economizers, and motorized ball valves. I am also designing 3D printed fixtures and wire management solutions to maximize space efficiency in the fume hood.
