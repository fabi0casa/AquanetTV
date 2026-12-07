param(
    [Parameter(Mandatory = $true)][string]$Source,
    [Parameter(Mandatory = $true)][string]$OutDir
)

Add-Type -ReferencedAssemblies System.Drawing -TypeDefinition @"
using System;
using System.Drawing;
using System.Drawing.Imaging;
using System.Runtime.InteropServices;

public class IconTrimmer {
    public static void Trim(string source, string outDir) {
        using (var orig = Image.FromFile(source)) {
            using (var src = new Bitmap(orig)) {
                var rect = new Rectangle(0, 0, src.Width, src.Height);
                var data = src.LockBits(rect, ImageLockMode.ReadOnly, PixelFormat.Format32bppArgb);
                int stride = data.Stride;
                byte[] bytes = new byte[stride * src.Height];
                Marshal.Copy(data.Scan0, bytes, 0, bytes.Length);
                src.UnlockBits(data);

                int minX = src.Width, maxX = -1, minY = src.Height, maxY = -1;
                for (int y = 0; y < src.Height; y++) {
                    int row = y * stride;
                    for (int x = 0; x < src.Width; x++) {
                        if (bytes[row + x * 4 + 3] > 0) {
                            if (x < minX) minX = x;
                            if (x > maxX) maxX = x;
                            if (y < minY) minY = y;
                            if (y > maxY) maxY = y;
                        }
                    }
                }
                if (maxX < 0) { minX = 0; minY = 0; maxX = src.Width - 1; maxY = src.Height - 1; }
                int cw = maxX - minX + 1;
                int ch = maxY - minY + 1;
                var bg = Color.FromArgb(255, 5, 10, 20);

                var specs = new[] { new { Nome = "icon.png", T = 80 }, new { Nome = "largeIcon.png", T = 130 } };
                foreach (var spec in specs) {
                    using (var bmp = new Bitmap(spec.T, spec.T)) {
                        using (var g = Graphics.FromImage(bmp)) {
                            g.InterpolationMode = System.Drawing.Drawing2D.InterpolationMode.HighQualityBicubic;
                            g.Clear(bg);
                            double scale = Math.Max(spec.T / (double)cw, spec.T / (double)ch);
                            float dw = (float)(cw * scale);
                            float dh = (float)(ch * scale);
                            float dx = (spec.T - dw) / 2f;
                            float dy = (spec.T - dh) / 2f;
                            g.DrawImage(src, new RectangleF(dx, dy, dw, dh), new Rectangle(minX, minY, cw, ch), GraphicsUnit.Pixel);
                        }
                        bmp.Save(System.IO.Path.Combine(outDir, spec.Nome), ImageFormat.Png);
                    }
                    Console.WriteLine("[lg-icons] " + spec.Nome + " " + spec.T + "x" + spec.T);
                }
            }
        }
    }
}
"@

[IconTrimmer]::Trim((Resolve-Path $Source).Path, $OutDir)
