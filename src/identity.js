/* Tidebound visual identity: preserve the familiar tropical world, then raise craft and material clarity.
   World coordinates stay authoritative; hero/detail art may use denser pixel clusters without changing collision. */
const TIDE_ART=(()=>{
  const harbor=Object.freeze({
    ink:"#172c36",deep:"#294650",shadow:"#3d5960",iron:"#71858a",
    timberDark:"#50352c",timber:"#8b5b3d",timberMid:"#ad7950",timberLight:"#d3a16e",timberSun:"#f0d09a",
    rope:"#d7c092",ironDark:"#394d55",ironLight:"#c0d2c8",
    sailShade:"#c6bd9e",sail:"#eee4c9",sailLight:"#fff4d8",
    coralDark:"#8c4a45",coral:"#c66d5e",coralLight:"#edaa83",
    hullDark:"#204753",hull:"#367b7e",hullLight:"#83bba7",
    waterDark:"#1d5c78",water:"#3b91a2",waterLight:"#83c8c1",foam:"#d8eee1"
  });
  return Object.freeze({
    name:"Tidebound: Saltwater Breeze",revision:7,ink:harbor.ink,
    philosophy:"Handcrafted tropical pixel art; recognizable shapes, richer materials, consistent warm light and cool shadows.",
    scale:Object.freeze({world:"existing",detail:"selective 2x clusters",anchor:"bottom-center",collision:"world-space; never derived from sprite bounds"}),
    rules:Object.freeze({outline:"deep blue-green, reserved for silhouette and contact edges",light:"upper-left warm key light",shadow:"cool blue-green, stepped rather than blurred",texture:"intentional clusters following material grain; avoid random noise",palette:"small shared ramps per material"}),
    harbor
  });
})();