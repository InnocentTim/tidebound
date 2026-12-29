shader_type canvas_item;

uniform float time_of_day : hint_range(0.0, 24.0) = 17.5;
uniform float is_dungeon : hint_range(0.0, 1.0) = 0.0;

void fragment() {
	float dusk = clamp(1.0 - abs(time_of_day - 18.0) / 2.2, 0.0, 1.0);
	float night = clamp((time_of_day - 19.5) / 1.5, 0.0, 1.0) + clamp((5.5 - time_of_day) / 1.5, 0.0, 1.0);
	night = clamp(night, 0.0, 1.0);

	// Smooth, moire-free ocean color gradient for outer viewport borders
	vec3 day_deep = vec3(0.08, 0.34, 0.48);
	vec3 day_mid = vec3(0.14, 0.50, 0.62);
	vec3 dusk_deep = vec3(0.11, 0.24, 0.38);
	vec3 dusk_warm = vec3(0.76, 0.48, 0.36);
	vec3 night_deep = vec3(0.04, 0.09, 0.18);
	vec3 dungeon_bg = vec3(0.05, 0.04, 0.10);

	float wave = sin(UV.x * 9.0 + TIME * 0.7) * 0.5 + cos(UV.y * 7.0 - TIME * 0.55) * 0.5;
	float grad = clamp(1.0 - UV.y * 0.85 + wave * 0.05, 0.0, 1.0);

	vec3 col = mix(day_deep, day_mid, grad);
	col = mix(col, mix(dusk_deep, dusk_warm, smoothstep(0.45, 1.0, UV.x * 0.6 + (1.0 - UV.y) * 0.5)), dusk * 0.7);
	col = mix(col, night_deep, night * 0.8);

	// Soft golden sun-glint shimmer (smooth, no pixelated grid moire)
	float glint = smoothstep(0.92, 1.0, sin(UV.x * 24.0 + TIME * 1.1 + sin(UV.y * 16.0)) * 0.5 + 0.5);
	col += vec3(0.95, 0.82, 0.58) * glint * (0.10 + dusk * 0.14) * (1.0 - night);

	col = mix(col, dungeon_bg, is_dungeon);
	COLOR = vec4(col, 1.0);
}
