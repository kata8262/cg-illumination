#version 300 es
precision highp float;

// Attributes
in vec3 position;
in vec2 uv;

// Uniforms
// projection 3D to 2D
uniform mat4 world;
uniform mat4 view;
uniform mat4 projection;
// height displacement
uniform vec2 ground_size;
uniform float height_scalar;
uniform sampler2D heightmap;
// material
uniform vec2 texture_scale;

// Output
out vec3 model_position;
out vec3 model_normal;
out vec2 model_uv;

// d = 2.0 * scale * (gray - 0.5)
vec3 displace(vec3 pos, vec2 tex) {
    float gray = texture(heightmap, tex).r;
    pos.y += 2.0 * height_scalar * (gray - 0.5);
    return (world * vec4(pos, 1.0)).xyz;
}

void main() {
    float delta = 0.01;
    vec4 world_pos = vec4(displace(position, uv), 1.0);
    vec3 neighbor1_pos = displace(position + vec3(delta, 0.0, 0.0), uv + vec2(delta, 0.0));
    vec3 neighbor2_pos = displace(position + vec3(0.0, 0.0, delta), uv + vec2(0.0, delta));

    vec3 tangent = neighbor1_pos - world_pos.xyz;
    vec3 bitangent = neighbor2_pos - world_pos.xyz;

    // Pass vertex position onto the fragment shader
    model_position = world_pos.xyz;
    // Pass vertex normal onto the fragment shader (v runs along +z, so swap order to keep normal pointing up)
    model_normal = normalize(cross(bitangent, tangent));
    // Pass vertex texcoord onto the fragment shader
    model_uv = uv;

    // Transform and project vertex from 3D world-space to 2D screen-space
    gl_Position = projection * view * world_pos;
}
