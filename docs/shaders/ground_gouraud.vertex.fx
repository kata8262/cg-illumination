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
uniform float mat_shininess;
uniform vec2 texture_scale;
// camera
uniform vec3 camera_position;
// lights
uniform int num_lights;
uniform vec3 light_positions[8];
uniform vec3 light_colors[8]; // Ip

// Output
out vec2 model_uv;
out vec3 diffuse_illum;
out vec3 specular_illum;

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

    // Surface normal of the displaced ground (v runs along +z, so swap order to keep normal pointing up)
    vec3 N = normalize(cross(bitangent, tangent));

    // Direction toward the viewer
    vec3 V = normalize(camera_position - world_pos.xyz);

    diffuse_illum = vec3(0.0);
    specular_illum = vec3(0.0);

    for (int i = 0; i < min(num_lights, 8); i++) {

        // Direction toward the light source
        vec3 L = normalize(light_positions[i] - world_pos.xyz);

        // Reflected light direction
        vec3 R = reflect(-L, N);

    

        // Pass diffuse and specular illumination onto the fragment shader
        float diffuse = max(dot(N, L), 0.0);
        diffuse_illum += light_colors[i] * diffuse;

        float specular = 0.0;
        if (diffuse > 0.0) {
            specular = pow(max(dot(R, V), 0.0), mat_shininess);
        }
        specular_illum += light_colors[i] * specular;
    }
    // Pass vertex texcoord onto the fragment shader
    model_uv = uv;

    // Transform and project vertex from 3D world-space to 2D screen-space
    gl_Position = projection * view * world_pos;
}
