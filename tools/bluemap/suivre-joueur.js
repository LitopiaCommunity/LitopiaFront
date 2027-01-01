/*
 * Complément de la BlueMap en ligne : suit le joueur nommé dans l'adresse, par exemple
 * https://bluemap.litopia.fr/?suivre=3f94e55a-a73a-4efc-ad66-a5d17c6e5789
 *
 * BlueMap (5.x) sait suivre un joueur, mais seulement après un clic dans sa liste des joueurs : rien dans
 * l'adresse ne le demande. Le site, qui affiche la carte dans un cadre d'un autre domaine, ne peut pas cliquer
 * à la place du visiteur. Ce script le fait donc de l'intérieur.
 *
 * Installation, sur le serveur de jeu :
 *   1. copier ce fichier dans le dossier web de BlueMap : bluemap/web/js/suivre-joueur.js ;
 *   2. dans plugins/BlueMap/webapp.conf (ou config/bluemap/webapp.conf) : scripts: ["js/suivre-joueur.js"] ;
 *   3. lancer « /bluemap reload light » : BlueMap réécrit web/settings.json, sans redémarrer le serveur.
 *
 * Il retire aussi l'interface de BlueMap (barre du haut, menu, boutons de zoom) : dans le cadre d'un profil,
 * il ne reste que la carte. On peut zoomer, tourner autour du joueur et incliner la vue, mais pas déplacer la
 * carte : BlueMap cesserait de le suivre, sans bouton pour y revenir.
 *
 * Chaque seconde, il envoie aussi la vue en cours (carte, position, zoom, angles) à la page qui contient le
 * cadre : le site s'en sert pour que « Ouvrir la carte » ouvre la BlueMap complète au même endroit.
 *
 * Sans paramètre « suivre », il ne fait rien : la carte ouverte directement ne change pas.
 */
(() => {
	const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
	const uuid = new URLSearchParams(window.location.search).get("suivre")?.toLowerCase() ?? "";

	if (!UUID.test(uuid)) {
		return;
	}

	// Toute l'interface est dans #app ; la carte et les noms des joueurs sont à côté, dans #map-container.
	// Le message d'état reste : c'est lui qui dit que la carte charge.
	const style = document.createElement("style");
	style.textContent = "#app > :not(.map-state-message) { display: none !important; }";
	document.head.appendChild(style);

	/** Assez près pour voir ce que fait le joueur, assez loin pour voir où il est. En blocs. */
	const DISTANCE = 120;

	/** Inclinaison de la caméra, en radians : 0 regarde la carte du dessus. */
	const ANGLE = 0.9;

	const ATTEMPT_EVERY_MS = 500;
	const VIEW_SENT_EVERY_MS = 1000;

	/** La vue, écrite comme BlueMap l'écrit dans son adresse après le « # ». */
	function describeView() {
		const app = window.bluemap;
		const map = app?.mapViewer?.map;
		const manager = app?.mapViewer?.controlsManager;

		if (!map || !manager) {
			return null;
		}

		const { x, y, z } = manager.position;
		const whole = [x, y, z, manager.distance].map((value) => value.toFixed(0));
		const angles = [manager.rotation, manager.angle, manager.tilt].map((value) => Number(value.toFixed(2)));
		return [map.data.id, ...whole, ...angles, manager.ortho.toFixed(0), "perspective"].join(":");
	}

	// Rien de secret dans une position sur une carte publique : n'importe quelle page qui affiche ce cadre
	// peut la recevoir.
	if (window.parent !== window) {
		let sentView = null;

		setInterval(() => {
			const view = describeView();

			if (view && view !== sentView) {
				sentView = view;
				window.parent.postMessage({ type: "litopia-carte-vue", vue: view }, "*");
			}
		}, VIEW_SENT_EVERY_MS);
	}

	/** Le joueur n'apparaît qu'une fois la carte et la liste des joueurs chargées. */
	const attempts = setInterval(() => {
		const app = window.bluemap;
		const manager = app?.mapViewer?.controlsManager;
		const marker = app?.playerMarkerManager?.getPlayerMarker(uuid);

		if (!marker || typeof manager?.controls?.followPlayerMarker !== "function") {
			return;
		}

		manager.distance = DISTANCE;
		manager.angle = ANGLE;

		// S'il est dans un autre monde, BlueMap change de carte de lui-même dans la seconde.
		manager.controls.followPlayerMarker(marker);

		// BlueMap arrête de suivre dès qu'on déplace la carte. Sans cet arrêt, il ramène la vue sur le joueur
		// à chaque image : le déplacement n'a plus d'effet, la rotation, l'inclinaison et le zoom restent.
		manager.controls.stopFollowingPlayerMarker = () => {};
		clearInterval(attempts);
	}, ATTEMPT_EVERY_MS);
})();
