import assert from "node:assert/strict";
import test from "node:test";
import { imageProps, originalImage } from "../../src/lib/image-props";

test("photos are requested at the shown size and lead back to the upload", () => {
  const upload = "https://lightsalmon-salamander-813298.hostingersite.com/uploads/articles/a b.jpg";
  const props = imageProps(upload, "130px");
  assert.equal(props.sizes, "130px");
  assert.match(props.srcSet ?? "", /w=128&q=75 128w/);
  assert.equal(originalImage(props.src), upload);
  assert.equal(originalImage(imageProps("/images/founders/iv-sir.jpg", "64px").src), "/images/founders/iv-sir.jpg");
});

test("addresses the image route does not accept stay unchanged", () => {
  for (const src of ["https://example.com/a.jpg", "http://shrimp.news/a.jpg", "data:image/png;base64,AA", "//cdn.test/a.jpg", "/images/logo.svg", ""]) {
    assert.deepEqual(imageProps(src, "130px"), { src });
    assert.equal(originalImage(src), null);
  }
});
