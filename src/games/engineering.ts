import type { GameSpec } from "../core/Activity";
import { create as game0 } from "./train-track-builder";
import { create as game1 } from "./water-works";
import { create as game2 } from "./little-city-builder";
import { create as game3 } from "./bridge-builder";
import { create as game4 } from "./gear-factory";
import { create as game5 } from "./domino-designer";
import { create as game6 } from "./block-builder";
import { create as game7 } from "./balloon-machine";
import { create as game8 } from "./magnet-playground";
import { create as game9 } from "./sink-or-float";
import { create as game10 } from "./electricity-workshop";
import { create as game11 } from "./light-mirrors";
import { create as game12 } from "./microscope-explorer";
 export const engineering: GameSpec[] = [
{"id":"train-track-builder","title":"Train Track Builder","symbol":"🚂","description":"Build rails, add a switch and send the train on a trip.","categories":["building"],create:game0},
{"id":"water-works","title":"Water Works","symbol":"💧","description":"Connect the pump to gardens and wheels with pipes and valves.","categories":["building"],create:game1},
{"id":"little-city-builder","title":"Little City Builder","symbol":"🏘️","description":"Lay streets, grow parks and send a car through town.","categories":["building"],create:game2},
{"id":"bridge-builder","title":"Bridge Builder","symbol":"🌉","description":"Make a crossing for the car, bus and truck.","categories":["building"],create:game3},
{"id":"gear-factory","title":"Gear Factory","symbol":"⚙️","description":"Mesh spinning wheels and power the toy factory.","categories":["building"],create:game4},
{"id":"domino-designer","title":"Domino Designer","symbol":"🁢","description":"Line up dominoes, turn corners and branch out.","categories":["building"],create:game5},
{"id":"block-builder","title":"Block Builder","symbol":"🧱","description":"Drop wooden blocks, arches, ramps and rollers.","categories":["building"],create:game6},
{"id":"balloon-machine","title":"Balloon Machine","symbol":"🎈","description":"Guide a floating balloon with fans, slides and spinners.","categories":["building"],create:game7},
{"id":"magnet-playground","title":"Magnet Playground","symbol":"🧲","description":"Flip magnets and see which way the cart rolls.","categories":["science"],create:game8},
{"id":"sink-or-float","title":"Sink or Float","symbol":"🛁","description":"Test objects in a tank and see where they settle.","categories":["science"],create:game9},
{"id":"electricity-workshop","title":"Electricity Workshop","symbol":"💡","description":"Complete a circuit with switches, bulbs and motors.","categories":["science"],create:game10},
{"id":"light-mirrors","title":"Light & Mirrors","symbol":"🔦","description":"Turn mirrors to bounce light into a star.","categories":["science"],create:game11},
{"id":"microscope-explorer","title":"Microscope Explorer","symbol":"🔬","description":"Zoom into tiny worlds and find hidden details.","categories":["science"],create:game12}
];
