#version 300 es
precision highp float;
out vec4 fragColor;
uniform vec3 cameraPosition;
uniform vec3 cameraDirectionVector;
uniform float iTime;
uniform vec2 viewportDimensions;
uniform vec3 cellDimensions;
uniform int maxRayMarch;

#define MAX_DIST 100.0
#define MIN_DIST 0.001

vec3 color;

float sdBox(vec3 p, vec3 s) {
    p = abs(p)-s;
	return length(max(p, 0.))+min(max(p.x, max(p.y, p.z)), 0.);
}

float sdSphere(vec3 p, float r){
  return length(p)-r;
}

float sdBoxFrame( vec3 p, vec3 b, float e,float r) 
{
       p = abs(p  )-b+r;
  vec3 q = abs(p+e)-e+r;
  return min(min(
      length(max(vec3(p.x,q.y,q.z),0.0))+min(max(p.x,max(q.y,q.z)),0.0),
      length(max(vec3(q.x,p.y,q.z),0.0))+min(max(q.x,max(p.y,q.z)),0.0)),
      length(max(vec3(q.x,q.y,p.z),0.0))+min(max(q.x,max(q.y,p.z)),0.0))-r;
}

float map(vec3 p){
  color = vec3(1);
  const int numOfObjects = 2;
  float sdfDist[numOfObjects];
  sdfDist[0] = sdBoxFrame(p-vec3(0,0,0), vec3(1.0,1.0,1.0), 0.1,0.05);
  sdfDist[1] = abs(p.y+2.0+sin(p.x+0.001*iTime))-1.0;
  // sdfDist[2] = sdSphere(p-vec3(0,0,0), 1.0);
  float minDist = sdfDist[0];
  for(int i=1;i<numOfObjects;i++){
    minDist = min(minDist, sdfDist[i]);
  }
  return minDist;
}

float rayMarch(vec3 ro, vec3 rd){
  float t=0.0;
  for(int i=0;i<maxRayMarch;i++){
    vec3 p=ro + rd*t;
    float d = map(p);
    t+=d;
    if(t>MAX_DIST||abs(d)<MIN_DIST)break;
  }
  return t;
}

vec3 getNormal(vec3 p){
  vec2 e = vec2(0.001,0);
  vec3 n = map(p)-vec3(map(p-e.xyy) , map(p-e.yxy) , map(p-e.yyx));
  return normalize(n);
}

vec3 getAmbientLight(vec3 color, float intensity){
  return color*intensity;
}

vec3 getDiffuseLight(vec3 color, vec3 lightPosition, float intensity, vec3 intersectionPoint, vec3 normal){
    vec3 lightVector = lightPosition - intersectionPoint;
    float distance = length(lightVector);
    lightVector = normalize(lightVector);

    float diff = max(dot(normal, lightVector), 0.0);

    float attenuation = 5.0 / (1.0 + 0.1 * distance * distance);
    return color * diff * attenuation*intensity;
}

vec3 getSpotLight(vec3 color, vec3 lightPosition, vec3 lightDirection, float spotLightSpreadAngle, float intensity, vec3 intersectionPoint, vec3 normal){
    vec3 lightToFragVector = normalize(intersectionPoint - lightPosition);
    float cosTheta = dot(lightToFragVector, normalize(lightDirection));
    float theta = acos(cosTheta);
    float spotEffect = smoothstep(spotLightSpreadAngle + 0.001,spotLightSpreadAngle, theta) * intensity;
    return color * spotEffect;
}

float softShadow( in vec3 ro, in vec3 rd,float maxt, float k )
{
    float res = 1.0;
    float t = 0.0;
    for( int i=0; i<256 && t<maxt; i++ )
    {
        float h = map(ro + rd*t);
        if( h<MIN_DIST )
            return 0.0;
        res = min( res, k*h/t );
        t += h;
    }
    return res;
}

vec3 getRayDirection(vec2 uv, vec3 p, vec3 f , float z){
    f = normalize(f); // f -> forward vector pointing from the camera to the look at point
    vec3 r = normalize(cross(vec3(0,1,0),f)); // u -> up vector for the camera (you can use any vector non parallel to f instead of vec3(0,1,0))
    vec3 u = cross(f,r); // r -> right vector
    // together with (f,r,u) we form a local orthagonal coordinate system for the camera
    vec3 c = f * z; // z is the distance of the camera from the to the 2D projection of the scene
    
    vec3 finalRayDirection = normalize(f + uv.x * r +uv.y * u);
    
    return finalRayDirection;
}

void main(){
  vec3 col=vec3(0);
  vec2 uv=(gl_FragCoord.xy-0.5*viewportDimensions.xy)/viewportDimensions.y;
  vec3 ro= cameraPosition;
  float z = 1.0;
  vec3 rd = getRayDirection(uv,ro,cameraDirectionVector,z);
  fragColor=vec4(rd,1);
  float d = rayMarch(ro,rd);
  if(d<MAX_DIST){
    vec3 p = ro + d*rd;
    vec3 n = getNormal(p);
    vec3 spotLightPosition = vec3(5);
    vec3 spotLightDirection = normalize(-vec3(5));
    float spotLightSpreadAngle = 0.174533;
    vec3 diffuseLightPosition = vec3(0,5,0);
    float diffuseShadow = softShadow(p+n*0.002, normalize(diffuseLightPosition-p),length(diffuseLightPosition-p),1.0);
    col = color*(
                  getAmbientLight(vec3(0.3,0.3,0.3),0.01)+
                  getDiffuseLight(vec3(0.0,0.5,0.3),diffuseLightPosition,0.3,p,n)*diffuseShadow+
                  getSpotLight(vec3(0.3,0.3,0.3),spotLightPosition,spotLightDirection,spotLightSpreadAngle,1.0,p,n)*0.0);
  } 
  col = pow(col, vec3(.4545));
  fragColor= vec4(col,1);
}