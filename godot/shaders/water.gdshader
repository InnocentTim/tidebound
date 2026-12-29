shader_type canvas_item;

uniform float time_of_day : hint_range(0.0, 24.0) = 17.5;
uniform vec2 cam_offset = vec2(0.0);

void fragment() {
	vec2 uv = UV * 24.0 + cam_offset * 0.0025;
	float t = TIME * 0.9;

	float w1 = sin(uv.x * 2.2 + t + sin(uv.y * 1.4 - t * 0.6));
	float w2 = cos(uv.y * 3.1 - t * 0.8 + sin(uv.x * 1.8 + t * 0.5));
	float wave = (w1 + w2) * 0.5;

	// Day, golden-hour dusk, dawn, and night water palettes
	float dusk = clamp(1.0 - abs(time_of_day - 18.0) / 2.2, 0.0, 1.0);
	float dawn = clamp(1.0 - abs(time_of_day - 6.8) / 1.8, 0.0, 1.0);
	float night = clamp((time_of_day - 19.3) / 1.5, 0.0, 1.0) + clamp((5.4 - time_of_day) / 1.2, 0.0, 1.0);
	night = clamp(night, 0.0, 1.0);

	vec3 day_deep = vec3(0.09, 0.44, 0.62);
	vec3 day_shallow = vec3(0.18, 0.64, 0.74);
	vec3 dusk_col = vec3(0.24, 0.34, 0.52);
	vec3 night_col = vec3(0.05, 0.14, 0.28);

	vec3 base = mix(day_deep, day_shallow, smoothstep(-0.6, 0.7, wave));
	base = mix(base, dusk_col, dusk * 0.55);
	base = mix(base, night_col, night * 0.75);

	// Golden horizon reflection + sparkling pixel glints
	float glint_raw = sin(floor(uv.x * 10.0) * 1.7 + floor(uv.y * 10.0) * 2.3 + floor(TIME * 4.0) * 0.7);
	float glint = step(0.93, glint_raw);
	vec3 glint_col = mix(vec3(0.84, 0.96, 1.0), vec3(1.0, 0.88, 0.58), max(dusk, dawn));
	glint_col = mix(glint_col, vec3(0.75, 0.88, 1.0), night * 0.8);

	// Subtle sunlit band across upper water at golden hour / dawn
	float sun_band = smoothstep(0.65, 0.0, UV.y) * max(dusk, dawn * 0.75);
	base += vec3(0.32, 0.18, 0.08) * sun_band;
	base = mix(base, glint_col, glint * 0.65);

	COLOR = vec4(base, 1.0);
}
