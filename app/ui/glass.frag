// Veil's reeded-glass glow (adapted from site/components/glass-glow.tsx) for Qt Quick's ShaderEffect.
// Diagonal liquid-glass strips over a drifting radial gradient, dithered, with alpha falling off at the
// edges so the native frosted window shows through. Compile: pyside6-qsb --qt6 -o glass.frag.qsb glass.frag
#version 440
layout(location = 0) in vec2 qt_TexCoord0;
layout(location = 0) out vec4 fragColor;
layout(std140, binding = 0) uniform buf {
    mat4 qt_Matrix;
    float qt_Opacity;
    float time;
    float dark;       // 1 dark palette, 0 light
    vec2 res;         // item size in device pixels
    float dpr;
    float strips;     // strip count across the width
    float glow;       // 0..1, how much of the colour shows (dims the scene behind content)
    vec2 center;      // glow centre in 0..1
};

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
}

vec3 ramp(float t) {
    // dark: #dabbe9 #5359bb #353974 #202129   light: #5359bb #9a9de6 #d4d3f2 #ecebf5
    vec3 a = mix(vec3(0.325, 0.349, 0.733), vec3(0.855, 0.733, 0.914), dark);
    vec3 b = mix(vec3(0.604, 0.616, 0.902), vec3(0.325, 0.349, 0.733), dark);
    vec3 c = mix(vec3(0.831, 0.827, 0.949), vec3(0.208, 0.224, 0.455), dark);
    vec3 d = mix(vec3(0.925, 0.922, 0.961), vec3(0.125, 0.129, 0.161), dark);
    if (t < 0.35) return mix(a, b, t / 0.35);
    if (t < 0.68) return mix(b, c, (t - 0.35) / 0.33);
    return mix(c, d, (t - 0.68) / 0.32);
}

float field(vec2 uv) {
    float aspect = res.x / res.y;
    float tt = time * 0.35;
    vec2 p = uv * 2.6;
    vec2 w = vec2(noise(p + vec2(tt * 0.6, tt * 0.2)), noise(p + 7.3 - vec2(tt * 0.3, tt * 0.5))) - 0.5;
    vec2 q = uv + w * 0.45;
    vec2 c = center + vec2(0.10 * sin(tt * 0.7), 0.06 * cos(tt * 0.5));
    float t = clamp(length((q - c) * vec2(aspect, 1.0)) / 0.80, 0.0, 1.0);
    return clamp((t - 0.5) * 1.25 + 0.5, 0.0, 1.0);
}

float bendAt(float x) {  // squircle dome slope -> refraction (n = 1.5); x: 0 rim, 1 flat
    float u = 1.0 - clamp(x, 0.0, 1.0);
    float den = pow(1.0 - pow(u, 4.0), 0.75);
    if (den < 1e-6) return 0.0;
    float ti = atan(min(u * u * u / den, 8.0));
    return sin(ti - asin(sin(ti) / 1.5));
}

void main() {
    vec2 frag = qt_TexCoord0 * res;
    const float a = -0.66;                       // strips run diagonally, like light through reeded glass
    mat2 R = mat2(cos(a), sin(a), -sin(a), cos(a));
    vec2 sp = R * frag;
    float sw = res.x / strips;
    float lx = mod(sp.x + 4000.0, sw);
    float s = lx / sw;
    float bevel = min(46.0 * dpr, sw * 0.5);
    float depth = min(lx, sw - lx);
    float dir = lx < sw * 0.5 ? 1.0 : -1.0;
    float shift = 54.0 * clamp(bendAt(depth / bevel) * 1.35, -1.0, 1.0) * dir * dpr;
    vec2 off = transpose(R) * vec2(shift, 0.0);
    float t = field(qt_TexCoord0 + off / res);
    vec3 col = ramp(t);
    col = mix(col, vec3(1.0), (dark > 0.5 ? 0.10 : 0.35) * clamp(1.0 - s / 0.06, 0.0, 1.0)); // rim catch-light
    col = mix(col, vec3(0.0), (dark > 0.5 ? 0.25 : 0.06) * clamp((s - 0.55) / 0.45, 0.0, 1.0)); // shade

    vec2 px = floor(frag / max(dpr, 1.0));
    float bn = fract(52.9829189 * fract(dot(px, vec2(0.06711056, 0.00583715))));
    col = floor(clamp(col, 0.0, 1.0) * 15.0 + bn) / 15.0;
    col += (hash(px * 1.37) - 0.5) * 0.05;

    float alpha = glow * (1.0 - smoothstep(0.45, 1.0, t) * 0.85);   // edges fade to the frosted window
    fragColor = vec4(clamp(col, 0.0, 1.0) * alpha, alpha) * qt_Opacity;
}
