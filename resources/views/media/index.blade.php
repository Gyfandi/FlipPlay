
<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Daftar Media | FlipPlay</title>

    <style>
        body {
            font-family: Arial, sans-serif;
            margin: 0;
            padding: 30px;
            background: #f4f6f9;
            color: #333;
        }

        h1 {
            margin-bottom: 8px;
        }

        .subtitle {
            color: #666;
            margin-bottom: 25px;
        }

        .table-container {
            overflow-x: auto;
            background: white;
            padding: 20px;
            border-radius: 10px;
            box-shadow: 0 2px 8px rgba(0,0,0,0.08);
        }

        table {
            width: 100%;
            border-collapse: collapse;
        }

        th, td {
            padding: 13px;
            border-bottom: 1px solid #ddd;
            text-align: left;
            white-space: nowrap;
        }

        th {
            background: #222b45;
            color: white;
        }

        tr:hover {
            background: #f5f7fb;
        }

        .status {
            color: #16834a;
            font-weight: bold;
        }

        a {
            color: #2563eb;
            font-weight: bold;
            text-decoration: none;
        }

        a:hover {
            text-decoration: underline;
        }

        .empty {
            color: #888;
            font-style: italic;
        }

        .count {
            margin-bottom: 15px;
            color: #555;
        }
    </style>
</head>
<body>

    <h1>Daftar Media FlipPlay</h1>
    <p class="subtitle">Katalog media anime, manga, dan light novel.</p>

    <p class="count">
        Total Media: <strong>{{ $media->count() }}</strong>
    </p>

    <div class="table-container">
        <table>
            <thead>
                <tr>
                    <th>ID</th>
                    <th>Judul</th>
                    <th>Tipe</th>
                    <th>Tahun Rilis</th>
                    <th>Detail</th>
                    <th>Status</th>
                    <th>File</th>
                    <th>Pengguna</th>
                </tr>
            </thead>

            <tbody>
                @forelse ($media as $item)
                    <tr>
                        <td>{{ $item->id }}</td>

                        <td><strong>{{ $item->title }}</strong></td>

                        <td>{{ ucfirst(str_replace('_', ' ', $item->type)) }}</td>

                        <td>{{ $item->release_year }}</td>

                        <td>
                            @if ($item->animeDetail)
                                {{ $item->animeDetail->episodes }} Episode
                            @elseif ($item->mangaDetail)
                                {{ $item->mangaDetail->volumes }} Volume
                            @elseif ($item->lightNovelDetail)
                                {{ $item->lightNovelDetail->chapters }} Chapter
                            @else
                                -
                            @endif
                        </td>

                        <td class="status">Tersedia</td>

                        <td>
                            @if ($item->image_path)
                                <a href="{{ asset('storage/' . $item->image_path) }}" target="_blank">
                                    Buka File
                                </a>
                            @else
                                <span class="empty">Tidak ada</span>
                            @endif
                        </td>

                        <td>
                            @forelse ($item->users as $user)
                                {{ $user->name }}@if (!$loop->last), @endif
                            @empty
                                -
                            @endforelse
                        </td>
                    </tr>
                @empty
                    <tr>
                        <td colspan="8" style="text-align:center;">
                            Belum ada media.
                        </td>
                    </tr>
                @endforelse
            </tbody>
        </table>
    </div>

</body>
</html>
