shader_type canvas_item;

uniform float time_of_day : hint_range(0.0, 24.0) = 17.5;
uniform float dungeon_mode : hint_range(0.0, 1.0) = 0.0;

void fragment() {
	float dusk = clamp(1.0 - abs(time_of_day - 18.0) / 2.2, 0.0, 1.0);
	float dawn = clamp(1.0 - abs(time_of_day - 6.8) / 1.8, 0.0, 1.0);
	float night = clamp((time_of_day - 19.3) / 1.5, 0.0, 1.0) + clamp((5.4 - time_of_day) / 1.2, 0.0, 1.0);
	night = clamp(night, 0.0, 1.0);

	// Diagonal warm Witchbrook sunbeams from top-left
	float ray_coord = UV.x * 1.15 - UV.y * 0.65;
	float rays = pow(0.5 + 0.5 * sin(ray_coord * 15.0 + TIME * 0.25), 3.0) * smoothstep(1.0, 0.0, UV.y) * smoothstep(0.95, 0.0, UV.x);
	float sun_strength = (1.0 - night) * (1.0 - dungeon_mode) * (0.14 + dusk * 0.22 + dawn * 0.18);

	// Warm golden-hour / dawn atmospheric tint
	vec3 warm_wash = mix(vec3(1.0, 0.84, 0.58), vec3(1.0, 0.56, 0.30), dusk);
	float wash_alpha = (dusk * 0.22 + dawn * 0.16) * (1.0 - dungeon_mode);

	// Cool twilight/night or deep dungeon shadow vignette
	vec2 d = UV - vec2(0.5);
	float vig = smoothstep(0.32, 0.92, length(d));
	vec3 vig_col = mix(vec3(0.10, 0.08, 0.22), vec3(0.04, 0.02, 0.12), max(night, dungeon_mode));
	float vig_alpha = (0.18 + night * 0.34 + dungeon_mode * 0.42) * vig;

	vec3 out_col = mix(warm_wash, vig_col, clamp(vig_alpha / max(0.001, vig_alpha + wash_alpha + rays * sun_strength), 0.0, 1.0));
	out_col += vec3(1.0, 0.92, 0.68) * rays * sun_strength;
	float out_alpha = clamp(wash_alpha + vig_alpha + rays * sun_strength * 0.65, 0.0, 0.68);

	COLOR = vec4(out_col, out_alpha);
}
